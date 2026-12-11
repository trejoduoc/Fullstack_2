import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Form, Row, Spinner, Table } from 'react-bootstrap';
import { ProductService } from '../services/dataService';
import { validateProduct } from '../services/productValidation';

const EMPTY_PRODUCT = {
  name: '',
  category: 'Accesorios',
  price: '',
  stock: '',
  offer: false,
  description: '',
};

const AdminPanel = () => {
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const loadProducts = async () => {
    setLoading(true);
    try {
      setProducts(await ProductService.getAll());
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    ProductService.getAll()
      .then((data) => {
        if (active) {
          setProducts(data);
          setError('');
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const updateField = (field, value) => {
    setNewProduct((current) => ({ ...current, [field]: value }));
    setValidationErrors((current) => ({ ...current, [field]: '' }));
  };

  const resetForm = () => {
    setNewProduct(EMPTY_PRODUCT);
    setEditingId(null);
    setValidationErrors({});
  };

  const handleCreateOrUpdate = async (event) => {
    event.preventDefault();
    setSuccess('');
    const errors = validateProduct(newProduct);
    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const product = {
      ...newProduct,
      name: newProduct.name.trim(),
      price: Number(newProduct.price),
      stock: Number(newProduct.stock),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await ProductService.update(editingId, product);
        setSuccess('Producto actualizado correctamente.');
      } else {
        await ProductService.create(product);
        setSuccess('Producto creado correctamente.');
      }
      resetForm();
      await loadProducts();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;
    setError('');
    setSuccess('');
    try {
      await ProductService.delete(id);
      setSuccess('Producto eliminado correctamente.');
      await loadProducts();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setNewProduct({
      ...product,
      price: String(product.price),
      stock: String(product.stock),
    });
    setValidationErrors({});
    setError('');
    setSuccess('');
  };

  return (
    <Container className="py-5">
      <div className="mb-4">
        <h1 className="catalog-title">Administración de inventario</h1>
        <p className="text-white-50">Los cambios se guardan en la base de datos del servidor.</p>
      </div>

      {error && <Alert variant="danger" role="alert">{error}</Alert>}
      {success && <Alert variant="success" role="status">{success}</Alert>}

      <Row className="g-4">
        <Col lg={4}>
          <Card className="product-card p-3">
            <h2 className="catalog-title h4 mb-3">{editingId ? 'Editar producto' : 'Agregar producto'}</h2>
            <Form onSubmit={handleCreateOrUpdate} noValidate>
              <Form.Group className="mb-3" controlId="productName">
                <Form.Label className="text-white">Nombre</Form.Label>
                <Form.Control
                  type="text"
                  autoComplete="off"
                  maxLength={120}
                  value={newProduct.name}
                  isInvalid={Boolean(validationErrors.name)}
                  onChange={(event) => updateField('name', event.target.value)}
                />
                <Form.Control.Feedback type="invalid">{validationErrors.name}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="productCategory">
                <Form.Label className="text-white">Categoría</Form.Label>
                <Form.Select
                  value={newProduct.category}
                  isInvalid={Boolean(validationErrors.category)}
                  onChange={(event) => updateField('category', event.target.value)}
                >
                  <option value="Alquiler">Alquiler</option>
                  <option value="Reacondicionado">Reacondicionado</option>
                  <option value="Accesorios">Accesorios</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">{validationErrors.category}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="productPrice">
                <Form.Label className="text-white">Precio ($)</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  step="0.01"
                  value={newProduct.price}
                  isInvalid={Boolean(validationErrors.price)}
                  onChange={(event) => updateField('price', event.target.value)}
                />
                <Form.Control.Feedback type="invalid">{validationErrors.price}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="productStock">
                <Form.Label className="text-white">Stock</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  step="1"
                  value={newProduct.stock}
                  isInvalid={Boolean(validationErrors.stock)}
                  onChange={(event) => updateField('stock', event.target.value)}
                />
                <Form.Control.Feedback type="invalid">{validationErrors.stock}</Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3" controlId="productDescription">
                <Form.Label className="text-white">Descripción</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  maxLength={1000}
                  value={newProduct.description || ''}
                  onChange={(event) => updateField('description', event.target.value)}
                />
              </Form.Group>

              <Form.Check
                className="text-white mb-4"
                id="productOffer"
                label="Producto en oferta"
                checked={Boolean(newProduct.offer)}
                onChange={(event) => updateField('offer', event.target.checked)}
              />

              <div className="d-flex gap-2">
                <Button variant="outdoor" className="btn-outdoor flex-grow-1" type="submit" disabled={submitting}>
                  {submitting ? <Spinner size="sm" animation="border" aria-label="Guardando" /> : editingId ? 'Actualizar' : 'Guardar'}
                </Button>
                {editingId && <Button variant="secondary" type="button" onClick={resetForm}>Cancelar</Button>}
              </div>
            </Form>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="product-card p-3">
            <h2 className="catalog-title h4 mb-3">Inventario</h2>
            {loading ? (
              <div className="text-center py-4" role="status">
                <Spinner animation="border" variant="warning" />
                <span className="visually-hidden">Cargando productos...</span>
              </div>
            ) : (
              <Table responsive className="text-white" aria-label="Inventario de productos">
                <thead className="text-warning">
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td><Badge bg="info">{product.category}</Badge></td>
                      <td>${product.price}</td>
                      <td>{product.stock}</td>
                      <td className="text-center">
                        <div className="d-flex gap-2 justify-content-center">
                          <Button variant="outline-light" size="sm" aria-label={`Editar ${product.name}`} onClick={() => startEdit(product)}>Editar</Button>
                          <Button variant="outline-danger" size="sm" aria-label={`Eliminar ${product.name}`} onClick={() => handleDelete(product.id)}>Eliminar</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && <tr><td colSpan="6" className="text-center">No hay productos registrados.</td></tr>}
                </tbody>
              </Table>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminPanel;
