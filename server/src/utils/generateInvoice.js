import Invoice from '../models/Invoice.js';
import { generateRandomString } from './helpers.js';

export const generateInvoiceNumber = async () => {
  try {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    const prefix = `INV-${year}${month}${day}-`;
    
    // Find the last invoice for today
    const lastInvoice = await Invoice.findOne({
      invoiceNumber: new RegExp(`^${prefix}`),
    }).sort({ createdAt: -1 });
    
    let sequence = 1;
    if (lastInvoice) {
      const lastSeq = parseInt(lastInvoice.invoiceNumber.split('-').pop());
      sequence = lastSeq + 1;
    }
    
    return `${prefix}${sequence.toString().padStart(4, '0')}`;
  } catch (error) {
    console.error('Error generating invoice number:', error);
    // Fallback to random number if database fails
    return `INV-${Date.now().toString().slice(-8)}-${generateRandomString(4)}`;
  }
};

export const calculateInvoiceTotals = (items, taxRate = 0, discount = 0) => {
  const subtotal = items.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity;
    const itemDiscount = item.discount || 0;
    return sum + itemTotal - itemDiscount;
  }, 0);

  const tax = (subtotal * taxRate) / 100;
  const total = subtotal + tax - discount;

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    discount: parseFloat(discount.toFixed(2)),
    total: parseFloat(total.toFixed(2)),
  };
};