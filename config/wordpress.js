// WordPress API Configuration
export const WORDPRESS_CONFIG = {
  API_URL: process.env.NEXT_PUBLIC_WORDPRESS_API_URL || '/api/wordpress',
  CUSTOM_API_URL: process.env.NEXT_PUBLIC_WORDPRESS_CUSTOM_API_URL || '/api/wordpress',
  MEDIA_URL: process.env.NEXT_PUBLIC_WORDPRESS_MEDIA_URL || 'https://cms.intraconstruct.ro/wp-content/uploads',
  SITE_URL: process.env.NEXT_PUBLIC_WORDPRESS_SITE_URL || 'https://cms.intraconstruct.ro',
};

// API Endpoints
export const API_ENDPOINTS = {
  COMPANIES: '/companies',
  PRODUCTS: '/products', 
  SERVICES: '/services',
  PROFESSIONALS: '/professionals',
  SEARCH: '/search',
  FILTER: '/filter',
  TAXONOMIES: {
    CONSTRUCTION_CATEGORY: '/construction_category',
    LOCATIONS: '/locations',
    PROFESSIONAL_TYPE: '/professional_type',
  }
};

// Post Types
export const POST_TYPES = {
  COMPANIES: 'companies',
  PRODUCTS: 'products',
  SERVICES: 'services',
  PROFESSIONALS: 'professionals',
};

// Taxonomy Names
export const TAXONOMIES = {
  CONSTRUCTION_CATEGORY: 'construction_category',
  LOCATIONS: 'locations',
  PROFESSIONAL_TYPE: 'professional_type',
};
