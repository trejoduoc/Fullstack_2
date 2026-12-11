import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

const AppNavbar = () => {
  const [cartCount, setCartCount] = useState(0);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem('nomadico_cart') || '[]');
      const total = cart.reduce((acc, item) => acc + item.quantity, 0);
      setCartCount(total);
    };

    updateCartCount();
    window.addEventListener('storage', updateCartCount);
    window.addEventListener('nomadico:cart-updated', updateCartCount);
    const interval = setInterval(updateCartCount, 500);

    return () => {
      window.removeEventListener('storage', updateCartCount);
      window.removeEventListener('nomadico:cart-updated', updateCartCount);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // La sesión local también se limpia si el servidor no está disponible.
    }
    navigate('/');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4 shadow">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold text-warning">Nomadico Outdoor</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link as={Link} to="/">Inicio</Nav.Link>
            <Nav.Link as={Link} to="/productos">Productos</Nav.Link>
            <Nav.Link as={Link} to="/contacto">Contacto</Nav.Link>

            {user ? (
              <Nav.Link className="text-warning fw-bold px-3">
                Hola, {user.username} {user.role === 'ADMIN' ? '🔑' : '🌲'}
              </Nav.Link>
            ) : (
              <Nav.Link as={Link} to="/login">Iniciar Sesión 🔑</Nav.Link>
            )}

            <Nav.Link as={Link} to="/carrito" className="position-relative px-3">
              <span className="me-1">🛒</span> Carrito
              {cartCount > 0 && (
                <Badge
                  pill
                  bg="danger"
                  className="position-absolute top-0 start-100 translate-middle rounded-pill"
                  style={{ fontSize: '0.7rem', border: '1px solid white', marginTop: '5px', marginLeft: '-5px' }}
                >
                  {cartCount}
                </Badge>
              )}
            </Nav.Link>

            {user && user.role === 'ADMIN' && (
              <Nav.Link as={Link} to="/admin">Admin 🛠️</Nav.Link>
            )}

            {user && (
              <Nav.Link onClick={handleLogout} className="text-white-50 ms-2" style={{ cursor: 'pointer', fontSize: '0.8rem' }}>
                Cerrar Sesión
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
