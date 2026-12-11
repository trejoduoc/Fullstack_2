const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateContactForm = (formData) => {
  const errors = {};

  ['nombre', 'apellido', 'mensaje'].forEach((field) => {
    if (!String(formData[field] ?? '').trim()) errors[field] = 'Este campo es obligatorio.';
  });

  const email = String(formData.email ?? '').trim();
  if (!email) errors.email = 'El correo electrónico es obligatorio.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Ingresa un correo electrónico válido.';

  return errors;
};