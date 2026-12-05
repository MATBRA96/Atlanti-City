const { validarCliente } = require('../src/validators');

describe('validarCliente (unitarias)', () => {
  test('acepta un cliente válido', () => {
    expect(validarCliente({ documento: '12345678', nombres: 'Ana', apellidos: 'Pérez' })).toEqual([]);
  });

  test('rechaza un documento que no tiene 8 dígitos', () => {
    expect(validarCliente({ documento: '123', nombres: 'Ana', apellidos: 'Pérez' }))
      .toContain('El documento debe tener 8 dígitos.');
  });

  test('exige nombres y apellidos', () => {
    const errores = validarCliente({ documento: '12345678', nombres: ' ', apellidos: '' });
    expect(errores).toHaveLength(2);
  });

  test('rechaza un correo con formato inválido', () => {
    expect(validarCliente({ documento: '12345678', nombres: 'Ana', apellidos: 'Pérez', correo: 'ana@' }))
      .toContain('El correo no es válido.');
  });

  test('no exige documento cuando se edita', () => {
    expect(validarCliente({ nombres: 'Ana', apellidos: 'Pérez' }, { requiereDocumento: false })).toEqual([]);
  });
});
