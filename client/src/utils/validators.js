export const PAKISTAN_PHONE_REGEX = /^(\+92|0)?3\d{9}$|^(\+92|0)?[2-9]\d{8,10}$/;
export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
export const POSTAL_CODE_REGEX = /^\d{5}$/;

export const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir',
];

export const isValidEmail = (value = '') => EMAIL_REGEX.test(String(value).trim());
export const isValidPakistanPhone = (value = '') =>
  PAKISTAN_PHONE_REGEX.test(String(value).trim());
export const isValidPostalCode = (value = '') =>
  POSTAL_CODE_REGEX.test(String(value).trim());
