export const API_BASE = 'http://localhost:5000';

export const API_ENDPOINTS = {
    CATALOG: {
        BRANDS: '/api/brands',
        CATEGORIES: '/api/catalog/categories',
        PRODUCTS: '/api/catalog/products',
    },

    // Inventory Module
    INVENTORY: {
        GODOWNS: '/api/inventory/godowns',
        STOCK_LEVELS: '/api/inventory/levels',
        GRN: '/api/inventory/grn',
    },

    // Partner Module
    PARTNERS: {
        BASE: '/api/partners',
        REGISTER: '/api/partners/register',
    },

    // Sales Module
    SALES: {
        CONFIRM: '/api/sales/confirm',
        NEW: '/api/sales/new',
        ORDERS: '/api/sales',
        DETAIL: (id) => `/api/sales/${id}`,
        PENDING: '/api/sales/pending-dispatches',
    },

    // Purchase Module
    PURCHASE: {
        NEW: '/api/purchase',
        PROCESS_GRN: '/api/purchase/process-grn',
    }
};

/**
 * Helper to get the base URL
 */
export const getBaseApiUrl = () => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';