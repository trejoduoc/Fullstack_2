import { normalizeApiError } from './axiosConfig';

describe('normalizeApiError', () => {
  it('keeps the HTTP status and API message', () => {
    const error = normalizeApiError({
      response: { status: 400, data: { message: 'El stock no puede ser negativo.' } },
    });
    expect(error.message).toBe('El stock no puede ser negativo. (HTTP 400)');
    expect(error.status).toBe(400);
  });

  it('formats validation details by field', () => {
    const error = normalizeApiError({
      response: { status: 400, data: { details: { name: 'es obligatorio', price: 'debe ser positivo' } } },
    });
    expect(error.message).toContain('name: es obligatorio');
    expect(error.message).toContain('price: debe ser positivo');
  });

  it('reports connection errors when the server does not respond', () => {
    const error = normalizeApiError({});
    expect(error.message).toBe('No fue posible conectar con el servidor.');
    expect(error.status).toBeUndefined();
  });
});