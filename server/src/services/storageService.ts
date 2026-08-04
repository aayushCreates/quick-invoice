import path from 'path';
import fs from 'fs';

const DATA_FILE = path.join(process.cwd(), 'invoices_db.json');

class StorageService {
  private invoices: any[] = [];

  constructor() {
    this.loadInvoicesFromFile();
  }

  private loadInvoicesFromFile() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        this.invoices = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Could not read existing invoices file, starting fresh', e);
      this.invoices = [];
    }
  }

  private saveInvoicesToFile() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.invoices, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed writing invoices to disk', e);
    }
  }

  public getAllInvoices(): any[] {
    return this.invoices;
  }

  public addInvoice(invoice: any): any[] {
    this.invoices = [invoice, ...this.invoices];
    this.saveInvoicesToFile();
    return this.invoices;
  }

  public saveAllInvoices() {
    this.saveInvoicesToFile();
  }
}

export const storageService = new StorageService();
