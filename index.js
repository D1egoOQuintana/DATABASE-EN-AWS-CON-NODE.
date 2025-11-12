const express = require('express');
const path = require('path');
const fs = require('fs');
const { sequelize, testConnection } = require('./config/database');
const Contacto = require('./models/Contacto');
const contactosRoutes = require('./routes/contactos');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Crear carpetas necesarias si no existen
const uploadsDir = path.join(__dirname, 'uploads');
const tempDir = path.join(__dirname, 'uploads', 'temp');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos desde la carpeta uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Servir el frontend desde la carpeta public
app.use(express.static(path.join(__dirname, 'public')));

// Middleware para logging de peticiones
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Rutas API
app.use('/contactos', contactosRoutes);

// Ruta raíz - sirve el frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Ruta 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: err.message
  });
});

// Función para iniciar el servidor
const startServer = async () => {
  try {
    // Probar conexión a la base de datos
    const connected = await testConnection();
    
    if (!connected) {
      console.error('No se pudo conectar a la base de datos. Verifica tu configuración.');
      process.exit(1);
    }

    // Sincronizar modelos con la base de datos
    await sequelize.sync({ alter: true });
    console.log('✓ Modelos sincronizados con la base de datos');

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
      console.log(`📍 URL: http://localhost:${PORT}`);
      console.log(`📊 Base de datos: ${process.env.DB_NAME}`);
      console.log(`📁 Carpeta de uploads: ${uploadsDir}`);
      console.log('='.repeat(50));
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

// Manejo de cierre graceful
process.on('SIGINT', async () => {
  console.log('\n🛑 Cerrando servidor...');
  await sequelize.close();
  console.log('✓ Conexión a base de datos cerrada');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Cerrando servidor...');
  await sequelize.close();
  console.log('✓ Conexión a base de datos cerrada');
  process.exit(0);
});

// Iniciar el servidor
startServer();
