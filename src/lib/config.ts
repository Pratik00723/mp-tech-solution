// Configuration for M.P. Tech Solution
// Environment variables are read at build time via Astro's import.meta.env

export const API_BASE = import.meta.env.PUBLIC_API_URL || 'http://localhost:5000/api';

export const SITE_CONFIG = {
  name: 'M.P. Tech Solution',
  phone: '+977 985-1110441',
  email: 'mpbaburaza@gmail.com',
  address: 'Lalitpur 44600, Nepal',
  siteUrl: import.meta.env.PUBLIC_SITE_URL || 'https://mptechsolution.com.np',
};
