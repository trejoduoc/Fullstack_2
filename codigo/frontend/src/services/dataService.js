import apiClient from '../api/axiosConfig';

const CART_STORAGE_KEY = 'nomadico_cart';

// Función auxiliar para agregar al carrito (exportada para ser usada en cualquier componente)
export const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event('nomadico:cart-updated'));
    return true;
};

export const ProductService = {
    async getAll() {
        const response = await apiClient.get('/products');
        return response.data;
    },

    async getById(id) {
        const response = await apiClient.get(`/products/${id}`);
        return response.data;
    },

    async create(product) {
        const response = await apiClient.post('/products', product);
        return response.data;
    },

    async update(id, product) {
        const response = await apiClient.put(`/products/${id}`, product);
        return response.data;
    },

    async delete(id) {
        await apiClient.delete(`/products/${id}`);
    },
};
