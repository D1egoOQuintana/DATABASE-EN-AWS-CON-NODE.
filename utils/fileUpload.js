const path = require('path');
const fs = require('fs');

/**
 * Guarda un archivo en la carpeta uploads local y retorna la URL relativa
 * @param {Object} file - Objeto file de multer
 * @returns {String} URL relativa del archivo guardado
 */
const saveFileLocally = (file) => {
  try {
    // Crear carpeta uploads si no existe
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generar nombre único para el archivo
    const timestamp = Date.now();
    const extension = path.extname(file.originalname);
    const filename = `contacto-${timestamp}${extension}`;
    
    // Ruta completa del archivo
    const destPath = path.join(uploadsDir, filename);
    
    // Mover archivo temporal a la carpeta uploads
    fs.renameSync(file.path, destPath);
    
    // Retornar URL relativa
    return `/uploads/${filename}`;
  } catch (error) {
    console.error('Error al guardar archivo localmente:', error);
    throw new Error('Error al guardar la imagen');
  }
};

/**
 * Elimina un archivo de la carpeta uploads
 * @param {String} fileUrl - URL relativa del archivo (ej: /uploads/foto.jpg)
 */
const deleteFileLocally = (fileUrl) => {
  try {
    if (!fileUrl) return;
    
    // Extraer nombre del archivo de la URL
    const filename = path.basename(fileUrl);
    const filePath = path.join(__dirname, '..', 'uploads', filename);
    
    // Eliminar archivo si existe
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`Archivo eliminado: ${filename}`);
    }
  } catch (error) {
    console.error('Error al eliminar archivo:', error);
  }
};

module.exports = { saveFileLocally, deleteFileLocally };
