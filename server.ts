import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// File path for server persistent backup
const DATA_FILE = path.join(process.cwd(), 'invoices_db.json');

// Memory store initialized from file if exists
let serverInvoices: any[] = [];
try {
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    serverInvoices = JSON.parse(raw);
  }
} catch (e) {
  console.warn('Could not read existing invoices file, starting fresh', e);
}

const saveInvoicesToFile = () => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(serverInvoices, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed writing invoices to disk', e);
  }
};

// --- Google Sheets Helper Function ---
async function appendInvoiceToGoogleSheet(invoice: any, spreadsheetIdOverride?: string) {
  const spreadsheetId = spreadsheetIdOverride || process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const serviceEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  let privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!spreadsheetId) {
    return { success: false, reason: 'Spreadsheet ID is not configured.' };
  }

  if (!serviceEmail || !privateKey) {
    return { success: false, reason: 'Service Account credentials not configured in environment variables.' };
  }

  try {
    // Format items as single string: "Rice 5kg x 2 @ 250; Sugar 1kg x 3 @ 45"
    const itemsFormatted = (invoice.items || [])
      .map((item: any) => `${item.name} x ${item.quantity} @ ${item.price}`)
      .join('; ');

    // Columns: Invoice No. | Date | Time | Customer Name | Mobile No. | Items | Subtotal | Discount | Total Amount | Payment Method
    const rowValues = [
      invoice.invoiceNo || '',
      invoice.date || '',
      invoice.time || '',
      invoice.customerName || '',
      invoice.customerMobile || '',
      itemsFormatted,
      invoice.subtotal || 0,
      invoice.discount || 0,
      invoice.totalAmount || 0,
      invoice.paymentMethod || '',
    ];

    // Format PEM key if needed
    if (privateKey.includes('\\n')) {
      privateKey = privateKey.replace(/\\n/g, '\n');
    }

    // Generate JWT token for Google Auth
    const jwtHeader = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
    const nowSec = Math.floor(Date.now() / 1000);
    const jwtClaim = Buffer.from(
      JSON.stringify({
        iss: serviceEmail,
        scope: 'https://www.googleapis.com/auth/spreadsheets',
        aud: 'https://oauth2.googleapis.com/token',
        exp: nowSec + 3600,
        iat: nowSec,
      })
    ).toString('base64url');

    const crypto = await import('crypto');
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(`${jwtHeader}.${jwtClaim}`);
    const signature = signer.sign(privateKey, 'base64url');
    const jwtToken = `${jwtHeader}.${jwtClaim}.${signature}`;

    // Exchange JWT for Access Token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwtToken,
      }),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      throw new Error(`Auth failed: ${errText}`);
    }

    const { access_token } = await tokenRes.json();

    // Append row to Google Sheet
    const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Invoices!A:J:append?valueInputOption=USER_ENTERED`;
    const appendRes = await fetch(appendUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: 'Invoices!A:J',
        majorDimension: 'ROWS',
        values: [rowValues],
      }),
    });

    if (!appendRes.ok) {
      // Retry appending without sheet name "Invoices!" in case the default tab is named Sheet1
      const fallbackUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A:J:append?valueInputOption=USER_ENTERED`;
      const fallbackRes = await fetch(fallbackUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: 'A:J',
          majorDimension: 'ROWS',
          values: [rowValues],
        }),
      });

      if (!fallbackRes.ok) {
        const appendErr = await fallbackRes.text();
        throw new Error(`Append failed: ${appendErr}`);
      }
    }

    return { success: true };
  } catch (error: any) {
    console.error('Google Sheets Sync Error:', error?.message || error);
    return { success: false, reason: error?.message || 'Google Sheets API error' };
  }
}

// --- API ROUTES ---

// GET /api/invoices
app.get('/api/invoices', (req, res) => {
  res.json(serverInvoices);
});

// POST /api/invoices
app.post('/api/invoices', async (req, res) => {
  const invoice = req.body;
  if (!invoice || !invoice.customerName) {
    return res.status(400).json({ error: 'Invalid invoice payload' });
  }

  // Prepend to server invoices list
  serverInvoices = [invoice, ...serverInvoices];
  saveInvoicesToFile();

  // Attempt Google Sheet Append
  const sheetResult = await appendInvoiceToGoogleSheet(invoice);

  res.json({
    invoice,
    syncedToSheet: sheetResult.success,
    sheetError: sheetResult.reason,
  });
});

// POST /api/sheets/sync-all
app.post('/api/sheets/sync-all', async (req, res) => {
  const { spreadsheetId } = req.body || {};
  let syncedCount = 0;
  let errors: string[] = [];

  for (const inv of serverInvoices) {
    const res = await appendInvoiceToGoogleSheet(inv, spreadsheetId);
    if (res.success) {
      syncedCount++;
      inv.syncedToSheet = true;
    } else {
      errors.push(`${inv.invoiceNo}: ${res.reason}`);
    }
  }

  saveInvoicesToFile();
  res.json({
    total: serverInvoices.length,
    syncedCount,
    errors: errors.slice(0, 3),
  });
});

// POST /api/sheets/test
app.post('/api/sheets/test', async (req, res) => {
  const { spreadsheetId } = req.body || {};
  const testInvoice = {
    invoiceNo: 'TEST-000',
    date: new Date().toISOString().split('T')[0],
    time: '12:00 PM',
    customerName: 'Test Customer',
    customerMobile: '0000000000',
    items: [{ name: 'Test Connection Item', quantity: 1, price: 10 }],
    subtotal: 10,
    discount: 0,
    totalAmount: 10,
    paymentMethod: 'Test',
  };

  const result = await appendInvoiceToGoogleSheet(testInvoice, spreadsheetId);
  res.json(result);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QuickStore Invoice server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
