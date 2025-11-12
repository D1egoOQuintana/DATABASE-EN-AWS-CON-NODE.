const express = require('express');
const router = express.Router();
const multer = require('multer');
const { Op } = require('sequelize');
const Contacto = require('../models/Contacto');
const { saveFileLocally, deleteFileLocally } = require('../utils/fileUpload');

// Configurar multer para almacenar archivos temporalmente en disco
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/temp/');
  },
  filename: (req, file, cb) => {
    cb(null, `temp-${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Límite de 5MB
  },
  fileFilter: (req, file, cb) => {
    // Validar tipos de archivo permitidos
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido. Solo se permiten imágenes (JPEG, PNG, GIF)'));
    }
  }
});

// GET /contactos - Obtener todos los contactos
router.get('/', async (req, res) => {
  try {
    const contactos = await Contacto.findAll({
      order: [['id', 'ASC']]
    });
    
    res.json({
      success: true,
      count: contactos.length,
      data: contactos
    });
  } catch (error) {
    console.error('Error al obtener contactos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los contactos',
      error: error.message
    });
  }
});

// GET /contactos/search?apellido= - Buscar contactos por apellido
router.get('/search', async (req, res) => {
  try {
    const { apellido } = req.query;
    
    if (!apellido) {
      return res.status(400).json({
        success: false,
        message: 'Debe proporcionar el parámetro "apellido" para la búsqueda'
      });
    }

    const contactos = await Contacto.findAll({
      where: {
        apellidos: {
          [Op.like]: `%${apellido}%`
        }
      },
      order: [['apellidos', 'ASC']]
    });

    res.json({
      success: true,
      count: contactos.length,
      query: apellido,
      data: contactos
    });
  } catch (error) {
    console.error('Error al buscar contactos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al buscar contactos',
      error: error.message
    });
  }
});

// POST /contactos - Crear un nuevo contacto (con o sin foto)
router.post('/', upload.single('foto'), async (req, res) => {
  try {
    const { nombre, apellidos, correo, fecha_nac } = req.body;

    // Validar campos requeridos
    if (!nombre || !apellidos || !correo || !fecha_nac) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos son requeridos: nombre, apellidos, correo, fecha_nac'
      });
    }

    let foto_url = null;

    // Si hay archivo, guardarlo localmente
    if (req.file) {
      try {
        foto_url = saveFileLocally(req.file);
      } catch (uploadError) {
        return res.status(500).json({
          success: false,
          message: 'Error al guardar la foto',
          error: uploadError.message
        });
      }
    }

    // Crear contacto en la base de datos
    const nuevoContacto = await Contacto.create({
      nombre,
      apellidos,
      correo,
      fecha_nac,
      foto_url
    });

    res.status(201).json({
      success: true,
      message: 'Contacto creado exitosamente',
      data: nuevoContacto
    });
  } catch (error) {
    console.error('Error al crear contacto:', error);
    
    // Manejar errores de validación de Sequelize
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Error de validación',
        errors: error.errors.map(e => e.message)
      });
    }
    
    // Manejar duplicados (correo único)
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'El correo electrónico ya está registrado'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al crear el contacto',
      error: error.message
    });
  }
});

// PUT /contactos/:id - Actualizar un contacto existente
router.put('/:id', upload.single('foto'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, apellidos, correo, fecha_nac } = req.body;

    // Buscar el contacto
    const contacto = await Contacto.findByPk(id);
    
    if (!contacto) {
      return res.status(404).json({
        success: false,
        message: 'Contacto no encontrado'
      });
    }

    // Preparar datos para actualizar
    const datosActualizacion = {};
    
    if (nombre) datosActualizacion.nombre = nombre;
    if (apellidos) datosActualizacion.apellidos = apellidos;
    if (correo) datosActualizacion.correo = correo;
    if (fecha_nac) datosActualizacion.fecha_nac = fecha_nac;

    // Si hay nueva foto, guardarla localmente
    if (req.file) {
      try {
        // Eliminar foto anterior si existe
        if (contacto.foto_url) {
          deleteFileLocally(contacto.foto_url);
        }
        
        const foto_url = saveFileLocally(req.file);
        datosActualizacion.foto_url = foto_url;
      } catch (uploadError) {
        return res.status(500).json({
          success: false,
          message: 'Error al guardar la nueva foto',
          error: uploadError.message
        });
      }
    }

    // Actualizar el contacto
    await contacto.update(datosActualizacion);

    res.json({
      success: true,
      message: 'Contacto actualizado exitosamente',
      data: contacto
    });
  } catch (error) {
    console.error('Error al actualizar contacto:', error);
    
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Error de validación',
        errors: error.errors.map(e => e.message)
      });
    }
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'El correo electrónico ya está registrado'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error al actualizar el contacto',
      error: error.message
    });
  }
});

// DELETE /contactos/:id - Eliminar un contacto
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const contacto = await Contacto.findByPk(id);
    
    if (!contacto) {
      return res.status(404).json({
        success: false,
        message: 'Contacto no encontrado'
      });
    }

    // Eliminar foto si existe
    if (contacto.foto_url) {
      deleteFileLocally(contacto.foto_url);
    }

    await contacto.destroy();

    res.json({
      success: true,
      message: 'Contacto eliminado exitosamente',
      data: { id }
    });
  } catch (error) {
    console.error('Error al eliminar contacto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el contacto',
      error: error.message
    });
  }
});

module.exports = router;
