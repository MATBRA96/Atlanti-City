import { useEffect, useState } from 'react';

async function api(ruta, opciones = {}) {
  const res = await fetch('/api' + ruta, {
    ...opciones,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
  });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos.error || (datos.errores || []).join(' ') || 'Error inesperado.');
  return datos;
}

const CAMPOS_CLIENTE = [
  { nombre: 'documento', etiqueta: 'Documento (8 dígitos)' },
  { nombre: 'nombres', etiqueta: 'Nombres' },
  { nombre: 'apellidos', etiqueta: 'Apellidos' },
  { nombre: 'telefono', etiqueta: 'Teléfono' },
  { nombre: 'correo', etiqueta: 'Correo electrónico' },
  { nombre: 'direccion', etiqueta: 'Dirección' },
];
const VACIO = Object.fromEntries(CAMPOS_CLIENTE.map((c) => [c.nombre, '']));

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api('/auth/sesion').then((d) => setUsuario(d.usuario)).finally(() => setCargando(false));
  }, []);

  if (cargando) return null;
  if (!usuario) return <Login onEntrar={setUsuario} />;
  return <Clientes usuario={usuario} onSalir={async () => { await api('/auth/logout', { method: 'POST' }); setUsuario(null); }} />;
}

function Login({ onEntrar }) {
  const [form, setForm] = useState({ nombre_usuario: '', contrasena: '' });
  const [error, setError] = useState('');

  async function enviar(e) {
    e.preventDefault();
    setError('');
    try {
      onEntrar(await api('/auth/login', { method: 'POST', body: form }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="login">
      <h1>Atlantic City</h1>
      <p>Ingresa con tu cuenta de empleado para acceder a los clientes.</p>
      <form onSubmit={enviar}>
        <label>Usuario
          <input value={form.nombre_usuario} onChange={(e) => setForm({ ...form, nombre_usuario: e.target.value })} required />
        </label>
        <label>Contraseña
          <input type="password" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} required />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit">Iniciar sesión</button>
      </form>
    </main>
  );
}

function Clientes({ usuario, onSalir }) {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [nuevo, setNuevo] = useState(VACIO);
  const [mensaje, setMensaje] = useState('');

  async function cargar(q = '') {
    try {
      setClientes(await api('/clientes?q=' + encodeURIComponent(q)));
    } catch (err) {
      setMensaje(err.message);
    }
  }

  useEffect(() => { cargar(); }, []);

  async function registrar(e) {
    e.preventDefault();
    try {
      await api('/clientes', { method: 'POST', body: nuevo });
      setNuevo(VACIO);
      setMensaje('Cliente registrado.');
      cargar(busqueda);
    } catch (err) {
      setMensaje(err.message);
    }
  }

  async function desactivar(id) {
    try {
      await api(`/clientes/${id}/desactivar`, { method: 'PATCH' });
      setMensaje('Cliente desactivado. Sus datos se conservan.');
      cargar(busqueda);
    } catch (err) {
      setMensaje(err.message);
    }
  }

  return (
    <main className="panel">
      <header>
        <h1>Clientes</h1>
        <p>{usuario.nombre} · {usuario.rol}</p>
        <button className="secundario" onClick={onSalir}>Cerrar sesión</button>
      </header>

      {mensaje && <p role="status" className="aviso">{mensaje}</p>}

      <section>
        <h2>Registrar cliente</h2>
        <form className="registro" onSubmit={registrar}>
          {CAMPOS_CLIENTE.map((c) => (
            <label key={c.nombre}>{c.etiqueta}
              <input value={nuevo[c.nombre]} onChange={(e) => setNuevo({ ...nuevo, [c.nombre]: e.target.value })}
                required={['documento', 'nombres', 'apellidos'].includes(c.nombre)} />
            </label>
          ))}
          <button type="submit">Guardar cliente</button>
        </form>
      </section>

      <section>
        <h2>Buscar y listar</h2>
        <form className="buscar" onSubmit={(e) => { e.preventDefault(); cargar(busqueda); }}>
          <input placeholder="Documento o nombre" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar cliente" />
          <button type="submit">Buscar</button>
        </form>
        {clientes.length === 0 ? (
          <p className="vacio">No hay clientes que coincidan con la búsqueda.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Documento</th><th>Nombre</th><th>Correo</th><th>Estado</th><th></th></tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id_cliente}>
                  <td>{c.documento}</td>
                  <td>{c.nombres} {c.apellidos}</td>
                  <td>{c.correo || '—'}</td>
                  <td>{c.estado}</td>
                  <td>
                    {usuario.rol === 'Administrador' && c.estado === 'activo' && (
                      <button className="secundario" onClick={() => desactivar(c.id_cliente)}>Desactivar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
