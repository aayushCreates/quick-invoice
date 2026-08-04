import { Request, Response } from 'express';
import { storageService } from '../services/storageService.js';
import { appendInvoiceToGoogleSheet } from '../services/googleSheetsService.js';

export const syncAllInvoicesToSheet = async (req: Request, res: Response): Promise<void> => {
  const { spreadsheetId } = req.body || {};
  const serverInvoices = storageService.getAllInvoices();
  let syncedCount = 0;
  let errors: string[] = [];

  for (const inv of serverInvoices) {
    const sheetRes = await appendInvoiceToGoogleSheet(inv, spreadsheetId);
    if (sheetRes.success) {
      syncedCount++;
      inv.syncedToSheet = true;
    } else {
      errors.push(`${inv.invoiceNo}: ${sheetRes.reason}`);
    }
  }

  storageService.saveAllInvoices();
  res.json({
    total: serverInvoices.length,
    syncedCount,
    errors: errors.slice(0, 3),
  });
};

export const testSheetConnection = async (req: Request, res: Response): Promise<void> => {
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
};
