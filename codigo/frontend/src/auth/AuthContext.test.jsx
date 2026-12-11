import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from './AuthContext.jsx';
import { useAuth } from './useAuth';
import { AuthService } from '../services/authService';

jest.mock('../services/authService', () => ({
  AuthService: {
    getCurrentUser: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
  },
}));

const ContextDisplay = () => {
  const { user, loading, login, logout } = useAuth();
  return (
    <div>
      <span>{loading ? 'Cargando sesión' : user?.username || 'Invitado'}</span>
      <button onClick={() => login({ username: 'admin', password: 'admin123' })}>Probar login</button>
      <button onClick={() => logout().catch(() => {})}>Probar logout</button>
    </div>
  );
};

const renderContext = () => render(<AuthProvider><ContextDisplay /></AuthProvider>);

describe('AuthProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AuthService.getCurrentUser.mockResolvedValue(null);
    AuthService.login.mockResolvedValue({ username: 'admin', role: 'ADMIN' });
    AuthService.logout.mockResolvedValue(undefined);
  });

  it('restores a session from the backend', async () => {
    AuthService.getCurrentUser.mockResolvedValueOnce({ username: 'admin', role: 'ADMIN' });
    renderContext();
    expect(await screen.findByText('admin')).toBeInTheDocument();
  });

  it('shows a guest when there is no server session', async () => {
    renderContext();
    expect(await screen.findByText('Invitado')).toBeInTheDocument();
  });

  it('updates the shared user state after login', async () => {
    renderContext();
    fireEvent.click(await screen.findByRole('button', { name: 'Probar login' }));
    expect(await screen.findByText('admin')).toBeInTheDocument();
  });

  it('clears the user after logout', async () => {
    AuthService.getCurrentUser.mockResolvedValueOnce({ username: 'admin', role: 'ADMIN' });
    renderContext();
    await screen.findByText('admin');
    fireEvent.click(screen.getByRole('button', { name: 'Probar logout' }));
    expect(await screen.findByText('Invitado')).toBeInTheDocument();
  });

  it('clears local session state even if the logout request fails', async () => {
    AuthService.getCurrentUser.mockResolvedValueOnce({ username: 'admin', role: 'ADMIN' });
    AuthService.logout.mockRejectedValueOnce(new Error('API no disponible'));
    renderContext();
    await screen.findByText('admin');
    fireEvent.click(screen.getByRole('button', { name: 'Probar logout' }));
    await waitFor(() => expect(screen.getByText('Invitado')).toBeInTheDocument());
  });
});