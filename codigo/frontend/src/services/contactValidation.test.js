import { validateContactForm } from './contactValidation';

const validForm = {
  nombre: 'Ana',
  apellido: 'Pérez',
  email: 'ana@example.com',
  mensaje: 'Necesito información.',
};

describe('validateContactForm', () => {
  it('accepts a valid contact form', () => {
    expect(validateContactForm(validForm)).toEqual({});
  });

  it('requires a first name', () => {
    expect(validateContactForm({ ...validForm, nombre: ' ' })).toHaveProperty('nombre');
  });

  it('requires a last name', () => {
    expect(validateContactForm({ ...validForm, apellido: '' })).toHaveProperty('apellido');
  });

  it('requires a message', () => {
    expect(validateContactForm({ ...validForm, mensaje: '' })).toHaveProperty('mensaje');
  });

  it('requires an email address', () => {
    expect(validateContactForm({ ...validForm, email: '' })).toHaveProperty('email');
  });

  it('rejects an invalid email address', () => {
    expect(validateContactForm({ ...validForm, email: 'ana-at-example' })).toHaveProperty('email');
  });
});