import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LoginPage from './LoginPage';
import { useAuth } from '../auth/useAuth';

jest.mock('../auth/useAuth', () => ({ useAuth: jest.fn() }));

const renderLogin = () => render(
  <MemoryRouter initialEntries={['/login']}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<p>Catálogo</p>} />
      <Route path="/admin" element={<p>Panel de administración</p>} />
    </Routes>
  </MemoryRouter>,
);

describe('LoginPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({ login: jest.fn().mockResolvedValue({ username: 'admin', role: 'ADMIN' }) });
  });

  it('renders labels linked to the username and password fields', () => {
    renderLogin();
    expect(screen.getByLabelText('Usuario')).toHaveAttribute('autocomplete', 'username');
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('autocomplete', 'current-password');
  });

  it('marks both credentials as required', () => {
    renderLogin();
    expect(screen.getByLabelText('Usuario')).toBeRequired();
    expect(screen.getByLabelText('Contraseña')).toBeRequired();
  });

  it('sends credentials and navigates to the admin panel after login', async () => {
    const user = userEvent.setup();
    const login = jest.fn().mockResolvedValue({ username: 'admin', role: 'ADMIN' });
    useAuth.mockReturnValue({ login });
    renderLogin();
    await user.type(screen.getByLabelText('Usuario'), 'admin');
    await user.type(screen.getByLabelText('Contraseña'), 'admin123');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(login).toHaveBeenCalledWith({ username: 'admin', password: 'admin123' });
    expect(await screen.findByText('Panel de administración')).toBeInTheDocument();
  });

  it('sends normal users to the catalog after login', async () => {
    const user = userEvent.setup();
    const login = jest.fn().mockResolvedValue({ username: 'usuario', role: 'USER' });
    useAuth.mockReturnValue({ login });
    renderLogin();
    await user.type(screen.getByLabelText('Usuario'), 'usuario');
    await user.type(screen.getByLabelText('Contraseña'), '12345678');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(login).toHaveBeenCalledWith({ username: 'usuario', password: '12345678' });
    expect(await screen.findByText('Catálogo')).toBeInTheDocument();
  });

  it('shows the server error when credentials are rejected', async () => {
    const user = userEvent.setup();
    const loginError = Object.assign(new Error('Credenciales incorrectas. (HTTP 401)'), { status: 401 });
    useAuth.mockReturnValue({ login: jest.fn().mockRejectedValue(loginError) });
    renderLogin();
    await user.type(screen.getByLabelText('Usuario'), 'admin');
    await user.type(screen.getByLabelText('Contraseña'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos.');
    expect(screen.getByRole('alert')).not.toHaveTextContent('HTTP 401');
  });
});