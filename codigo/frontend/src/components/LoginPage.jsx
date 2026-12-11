import React, { useState } from 'react';
import { Alert, Button, Card, Container, Form, Spinner } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

const LoginPage = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const authenticatedUser = await login(credentials);
      const destination = authenticatedUser.role === 'ADMIN'
        ? location.state?.from?.pathname || '/admin'
        : '/';
      navigate(destination, { replace: true });
    } catch (loginError) {
      setError(loginError.status === 401
        ? 'Usuario o contraseña incorrectos.'
        : loginError.message || 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
      <Card className="product-card p-4 shadow-lg" style={{ width: 'min(100%, 420px)' }}>
        <div className="text-center mb-4">
          <h1 className="catalog-title h2">Iniciar sesión</h1>
          <p className="text-white-50 mb-0">Ingresa con tu cuenta. Solo administración permite modificar productos.</p>
        </div>
        {error && <Alert variant="danger" role="alert">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="loginUsername">
            <Form.Label className="text-white">Usuario</Form.Label>
            <Form.Control
              type="text"
              autoComplete="username"
              required
              value={credentials.username}
              onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
            />
          </Form.Group>
          <Form.Group className="mb-4" controlId="loginPassword">
            <Form.Label className="text-white">Contraseña</Form.Label>
            <Form.Control
              type="password"
              autoComplete="current-password"
              required
              value={credentials.password}
              onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
            />
          </Form.Group>
          <Button variant="outdoor" className="btn-outdoor w-100" type="submit" disabled={submitting}>
            {submitting ? <Spinner size="sm" animation="border" aria-label="Ingresando" /> : 'Ingresar'}
          </Button>
        </Form>
      </Card>
    </Container>
  );
};

export default LoginPage;