function validarCliente(datos = {}, { requiereDocumento = true } = {}) {
  const errores = [];
  if (requiereDocumento && !/^\d{8}$/.test(String(datos.documento || '').trim())) {
    errores.push('El documento debe tener 8 dígitos.');
  }
  if (!String(datos.nombres || '').trim()) errores.push('Los nombres son obligatorios.');
  if (!String(datos.apellidos || '').trim()) errores.push('Los apellidos son obligatorios.');
  if (datos.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {
    errores.push('El correo no es válido.');
  }
  return errores;
}

module.exports = { validarCliente };
