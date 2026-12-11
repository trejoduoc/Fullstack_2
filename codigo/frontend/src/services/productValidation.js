export const validateProduct = (product) => {
  const errors = {};
  const name = String(product.name ?? '').trim();
  const category = String(product.category ?? '').trim();
  const priceText = String(product.price ?? '').trim();
  const stockText = String(product.stock ?? '').trim();
  const price = Number(priceText);
  const stock = Number(stockText);

  if (!name) errors.name = 'El nombre es obligatorio.';
  if (!category) errors.category = 'La categoría es obligatoria.';
  if (!priceText || !Number.isFinite(price) || price < 0) errors.price = 'Ingresa un precio igual o mayor a cero.';
  if (!stockText || !Number.isInteger(stock) || stock < 0) errors.stock = 'Ingresa un stock entero igual o mayor a cero.';

  return errors;
};