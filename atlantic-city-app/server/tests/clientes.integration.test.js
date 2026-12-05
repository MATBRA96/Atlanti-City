const request = require('supertest');
const { crearApp } = require('../src/app');
const db = require('../src/db');

const app = crearApp();
const DOC_PRUEBA = '99999999';

afterAll(async () => {
  await db.query('DELETE FROM clientes WHERE documento = @doc', { doc: DOC_PRUEBA });
  await db.close();
});

describe('API de clientes (integración)', () => {
  test('no permite listar clientes sin sesión', async () => {
    const res = await request(app).get('/api/clientes');
    expect(res.status).toBe(401);
  });

  test('registra, rechaza duplicado y desactiva un cliente', async () => {
    const agente = request.agent(app);
    const login = await agente.post('/api/auth/login').send({
      nombre_usuario: process.env.ADMIN_USER || 'admin',
      contrasena: process.env.ADMIN_PASS || 'admin123',
    });
    expect(login.status).toBe(200);

    const datos = { documento: DOC_PRUEBA, nombres: 'Prueba', apellidos: 'Cliente' };
    const alta = await agente.post('/api/clientes').send(datos);
    expect(alta.status).toBe(201);

    const duplicado = await agente.post('/api/clientes').send(datos);
    expect(duplicado.status).toBe(409);

    const baja = await agente.patch(`/api/clientes/${alta.body.id_cliente}/desactivar`);
    expect(baja.status).toBe(200);

    const { recordset } = await db.query('SELECT estado FROM clientes WHERE id_cliente = @id', {
      id: alta.body.id_cliente,
    });
    expect(recordset[0].estado).toBe('inactivo');
  });
});
