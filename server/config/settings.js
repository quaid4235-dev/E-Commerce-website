const storeSettings = {
  storeName: 'SHOPORA',
  currency: 'PKR',
  currencySymbol: 'Rs.',
  freeShippingThreshold: Number(process.env.FREE_SHIPPING_THRESHOLD) || 5000,
  standardShippingFee: Number(process.env.STANDARD_SHIPPING_FEE) || 200,
  announcementMessage:
    process.env.ANNOUNCEMENT_MESSAGE ||
    'Free shipping on orders above Rs. 5,000 across Pakistan | Cash on Delivery Available',
  lowStockThreshold: Number(process.env.LOW_STOCK_THRESHOLD) || 5,
  allowedOrderStatuses: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
  orderStatusTransitions: {
    pending: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    processing: ['processing', 'shipped', 'delivered', 'cancelled'],
    shipped: ['shipped', 'delivered'],
    delivered: ['delivered'],
    cancelled: ['cancelled'],
  },
  allowedPaymentStatuses: ['unpaid', 'paid'],
  allowedPaymentMethods: ['COD'],
};

module.exports = storeSettings;
