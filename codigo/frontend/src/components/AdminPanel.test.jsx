import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminPanel from './AdminPanel';
import { ProductService } from '../services/dataService';

jest.mock('../services/dataService', () => ({
  ProductService: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

const existingProduct = {
  id: 1,
  name: 'Carpa 2 Personas',
  category: 'Alquiler',
  price: 15000,
  stock: 5,
  offer: false,
  description: 'Carpa impermeable',
};

describe('AdminPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    ProductService.getAll.mockResolvedValue([existingProduct]);
    ProductService.create.mockResolvedValue({ id: 2 });
    ProductService.update.mockResolvedValue(existingProduct);
    ProductService.delete.mockResolvedValue(undefined);
  });

  it('loads products from the API and renders the inventory', async () => {
    render(<AdminPanel />);
    expect(await screen.findByText('Carpa 2 Personas')).toBeInTheDocument();
    expect(ProductService.getAll).toHaveBeenCalled();
  });

  it('validates required fields before sending a create request', async () => {
    const user = userEvent.setup();
    render(<AdminPanel />);
    await user.click(await screen.findByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(ProductService.create).not.toHaveBeenCalled();
  });

  it('creates a product with numeric price and stock', async () => {
    const user = userEvent.setup();
    render(<AdminPanel />);
    await user.type(screen.getByLabelText('Nombre'), 'Filtro nuevo');
    await user.type(screen.getByLabelText('Precio ($)'), '7900');
    await user.type(screen.getByLabelText('Stock'), '4');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(ProductService.create).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Filtro nuevo',
      price: 7900,
      stock: 4,
    })));
    expect(await screen.findByText('Producto creado correctamente.')).toBeInTheDocument();
  });

  it('updates the selected product', async () => {
    const user = userEvent.setup();
    render(<AdminPanel />);
    await user.click(await screen.findByRole('button', { name: 'Editar Carpa 2 Personas' }));
    const stockField = screen.getByLabelText('Stock');
    await user.clear(stockField);
    await user.type(stockField, '8');
    await user.click(screen.getByRole('button', { name: 'Actualizar' }));
    await waitFor(() => expect(ProductService.update).toHaveBeenCalledWith(1, expect.objectContaining({ stock: 8 })));
  });

  it('shows the HTTP 400 error returned by the backend', async () => {
    const user = userEvent.setup();
    ProductService.create.mockRejectedValueOnce(new Error('Revisa los datos del formulario. (HTTP 400)'));
    render(<AdminPanel />);
    await user.type(screen.getByLabelText('Nombre'), 'Filtro nuevo');
    await user.type(screen.getByLabelText('Precio ($)'), '7900');
    await user.type(screen.getByLabelText('Stock'), '4');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('HTTP 400');
  });

  it('deletes an item after confirmation', async () => {
    window.confirm = jest.fn().mockReturnValue(true);
    render(<AdminPanel />);
    fireEvent.click(await screen.findByRole('button', { name: 'Eliminar Carpa 2 Personas' }));
    await waitFor(() => expect(ProductService.delete).toHaveBeenCalledWith(1));
  });
});