import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Invoice, StoreSettings } from '../types';

export const downloadInvoicePDF = async (
  invoice: Invoice,
  settings: StoreSettings,
  elementId: string = 'printable-invoice-content'
): Promise<boolean> => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error('Invoice element not found');
      return false;
    }

    // Capture the HTML element as canvas
    const canvas = await html2canvas(element, {
      scale: 2, // higher DPI for sharp text
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    
    const fileName = `${invoice.invoiceNo}_${invoice.customerName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
    pdf.save(fileName);
    return true;
  } catch (error) {
    console.error('Failed to generate PDF:', error);
    return false;
  }
};

export const printInvoiceDirectly = (elementId: string = 'printable-invoice-content') => {
  const element = document.getElementById(elementId);
  if (!element) {
    window.print();
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    window.print();
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice Print</title>
        <style>
          body {
            font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            color: #111827;
            background: #ffffff;
          }
          * { box-sizing: border-box; }
          .no-print { display: none !important; }
          @page {
            size: A4;
            margin: 15mm;
          }
        </style>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body>
        ${element.innerHTML}
        <script>
          setTimeout(() => {
            window.print();
            window.close();
          }, 500);
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};
