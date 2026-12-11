import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../auth/useAuth';

jest.mock('../auth/useAuth', () => ({ useAuth: jest.fn() }));

const renderRoute = (authState) => {
  useAuth.mockReturnValue(authState);
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/admin" element={<ProtectedRoute><p>Inventario privado</p></ProtectedRoute>} />
        <Route path="/login" element={<p>Iniciar sesión requerido</p>} />
        <Route path="/" element={<p>Inicio público</p>} />
      </Routes>
    </MemoryRouter>,
  );
};

describe('ProtectedRoute', () => {
  it('redirects an anonymous visitor to login', () => {
    renderRoute({ user: null, loading: false });
    expect(screen.getByText('Iniciar sesión requerido')).toBeInTheDocument();
  });

  it('renders private content for an administrator', () => {
    renderRoute({ user: { username: 'admin', role: 'ADMIN' }, loading: false });
    expect(screen.getByText('Inventario privado')).toBeInTheDocument();
  });

  it('redirects an authenticated user with the wrong role', () => {
    renderRoute({ user: { username: 'cliente', role: 'USER' }, loading: false });
    expect(screen.getByText('Inicio público')).toBeInTheDocument();
  });

  it('waits for the session check before rendering a route', () => {
    renderRoute({ user: null, loading: true });
    expect(screen.getByRole('status', { name: 'Verificando sesión' })).toBeInTheDocument();
  });
});