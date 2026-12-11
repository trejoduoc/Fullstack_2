import { validateProduct } from './productValidation';

const validProduct = {
  name: 'Carpa de montaña',
  category: 'Alquiler',
  price: '15000',
  stock: '5',
};

describe('validateProduct', () => {
  it('accepts a complete valid product', () => {
    expect(validateProduct(validProduct)).toEqual({});
  });

  it('rejects a missing name', () => {
    expect(validateProduct({ ...validProduct, name: '' })).toHaveProperty('name');
  });

  it('rejects a whitespace-only name', () => {
    expect(validateProduct({ ...validProduct, name: '   ' })).toHaveProperty('name');
  });

  it('rejects a missing category', () => {
    expect(validateProduct({ ...validProduct, category: '' })).toHaveProperty('category');
  });

  it('rejects a missing price', () => {
    expect(validateProduct({ ...validProduct, price: '' })).toHaveProperty('price');
  });

  it('rejects a non-numeric price', () => {
    expect(validateProduct({ ...validProduct, price: 'abc' })).toHaveProperty('price');
  });

  it('rejects a negative price', () => {
    expect(validateProduct({ ...validProduct, price: '-1' })).toHaveProperty('price');
  });

  it('accepts a zero price', () => {
    expect(validateProduct({ ...validProduct, price: '0' })).not.toHaveProperty('price');
  });

  it('rejects a missing stock value', () => {
    expect(validateProduct({ ...validProduct, stock: '' })).toHaveProperty('stock');
  });

  it('rejects a negative stock value', () => {
    expect(validateProduct({ ...validProduct, stock: '-2' })).toHaveProperty('stock');
  });

  it('rejects fractional stock', () => {
    expect(validateProduct({ ...validProduct, stock: '1.5' })).toHaveProperty('stock');
  });

  it('accepts zero stock', () => {
    expect(validateProduct({ ...validProduct, stock: '0' })).not.toHaveProperty('stock');
  });
});