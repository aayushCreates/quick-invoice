import crypto from 'crypto';

export interface GoogleSheetsSyncResult {
  success: boolean;
  reason?: string;
}

export async function appendInvoiceToGoogleSheet(
  invoice: any,
  spreadsheetIdOverride?: string
): Promise<GoogleSheetsSyncResult> {
  const spreadsheetId = spreadsheetIdOverride || process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const serviceEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  let privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!spreadsheetId) {
    return { success: false, reason: 'Spreadsheet ID is not configured.' };
  }

  if (!serviceEmail || !privateKey) {
    return { success: false, reason: 'Service Account credentials not configured in server environment.' };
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
