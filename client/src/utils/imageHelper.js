import { API_ORIGIN } from '../api/axios';

export const FALLBACK_PRODUCT_IMAGE = '/images/placeholder-product.svg';
export const FALLBACK_CATEGORY_IMAGE = '/images/category-default.svg';

export const resolveImageUrl = (src, fallback = FALLBACK_PRODUCT_IMAGE) => {
  if (!src || typeof src !== 'string') return fallback;
  const trimmed = src.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/uploads/')) {
    return `${API_ORIGIN}${trimmed}`;
  }
  return trimmed;
};

export const handleImageError = (event, fallback = FALLBACK_PRODUCT_IMAGE) => {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = fallback;
};
