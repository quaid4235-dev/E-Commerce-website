const storeSettings = require('../config/settings');

const formatCurrency = (amount) => {
  const numericAmount = Number(amount) || 0;
  return `${storeSettings.currencySymbol} ${numericAmount.toLocaleString('en-PK')}`;
};

const calculateShippingFee = (subtotal) => {
  const numericSubtotal = Number(subtotal) || 0;
  if (numericSubtotal <= 0) return 0;
  return numericSubtotal >= storeSettings.freeShippingThreshold
    ? 0
    : storeSettings.standardShippingFee;
};

const calculateOrderTotals = (items = []) => {
  const subtotal = items.reduce((sum, item) => {
    const price = Number(item.price) || 0;
    const quantity = Number(item.quantity) || 0;
    return sum + price * quantity;
  }, 0);

  const shippingFee = calculateShippingFee(subtotal);
  const discount = 0;
  const totalAmount = Math.max(0, subtotal + shippingFee - discount);

  return {
    subtotal,
    shippingFee,
    discount,
    totalAmount,
  };
};

module.exports = {
  formatCurrency,
  calculateShippingFee,
  calculateOrderTotals,
};
