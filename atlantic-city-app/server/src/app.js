const express = require('express');
const session = require('express-session');
const authRoutes = require('./routes/auth');
const clienteRoutes = require('./routes/clientes');

function crearApp() {
  const app = express();
  app.use(express.json());
  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'cambiar-en-produccion',
      resave: false,
      saveUninitialized: false,
      cookie: { httpOnly: true, sameSite: 'lax' },
    })
  );
  app.use('/api/auth', authRoutes);
  app.use('/api/clientes', clienteRoutes);
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Ocurrió un error. Intenta de nuevo.' });
  });
  return app;
}

module.exports = { crearApp };
