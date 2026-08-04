import { Request, Response } from 'express';
import { storageService } from '../services/storageService.js';
import { appendInvoiceToGoogleSheet } from '../services/googleSheetsService.js';

export const getInvoices = (req: Request, res: Response): void => {
  const invoices = storageService.getAllInvoices();
  res.json(invoices);
};

export const createInvoice = async (req: Request, res: Response): Promise<void> => {
  const invoice = req.body;
  if (!invoice || !invoice.customerName) {
    res.status(400).json({ error: 'Invalid invoice payload' });
    return;
  }

  storageService.addInvoice(invoice);

  // Attempt Google Sheet Append
  const sheetResult = await appendInvoiceToGoogleSheet(invoice);

  res.json({
    invoice,
    syncedToSheet: sheetResult.success,
    sheetError: sheetResult.reason,
  });
};
