export const formatCurrency = (amount) => {
  const numericAmount = Number(amount) || 0;
  return `Rs. ${numericAmount.toLocaleString('en-PK')}`;
};

export const calculateDiscountPercent = (price, originalPrice) => {
  const current = Number(price) || 0;
  const original = Number(originalPrice) || 0;
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
};

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
