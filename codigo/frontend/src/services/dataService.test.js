import apiClient from '../api/axiosConfig';
import { addToCart, ProductService } from './dataService';

jest.mock('../api/axiosConfig', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

const product = { id: 8, name: 'Filtro de agua', category: 'Accesorios', price: 8000, stock: 5 };

describe('ProductService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reads the product collection through the API', async () => {
    apiClient.get.mockResolvedValue({ data: [product] });
    await expect(ProductService.getAll()).resolves.toEqual([product]);
    expect(apiClient.get).toHaveBeenCalledWith('/products');
  });

  it('reads a product by ID', async () => {
    apiClient.get.mockResolvedValue({ data: product });
    await expect(ProductService.getById(8)).resolves.toEqual(product);
    expect(apiClient.get).toHaveBeenCalledWith('/products/8');
  });

  it('creates a product with a POST request', async () => {
    apiClient.post.mockResolvedValue({ data: product });
    await expect(ProductService.create(product)).resolves.toEqual(product);
    expect(apiClient.post).toHaveBeenCalledWith('/products', product);
  });

  it('updates a product with a PUT request', async () => {
    apiClient.put.mockResolvedValue({ data: product });
    await expect(ProductService.update(8, product)).resolves.toEqual(product);
    expect(apiClient.put).toHaveBeenCalledWith('/products/8', product);
  });

  it('deletes a product with a DELETE request', async () => {
    apiClient.delete.mockResolvedValue({ status: 204 });
    await expect(ProductService.delete(8)).resolves.toBeUndefined();
    expect(apiClient.delete).toHaveBeenCalledWith('/products/8');
  });

  it('propagates API errors to the component', async () => {
    apiClient.get.mockRejectedValue(new Error('Servicio no disponible'));
    await expect(ProductService.getAll()).rejects.toThrow('Servicio no disponible');
  });
});

describe('addToCart', () => {
  beforeEach(() => localStorage.clear());

  it('adds a new item with quantity one', () => {
    addToCart(product);
    expect(JSON.parse(localStorage.getItem('nomadico_cart'))).toEqual([{ ...product, quantity: 1 }]);
  });

  it('increments the quantity when an item already exists', () => {
    localStorage.setItem('nomadico_cart', JSON.stringify([{ ...product, quantity: 2 }]));
    addToCart(product);
    expect(JSON.parse(localStorage.getItem('nomadico_cart'))[0].quantity).toBe(3);
  });
});