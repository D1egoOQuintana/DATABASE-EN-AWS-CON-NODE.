const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

// Configurar cliente S3
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

/**
 * Sube un archivo a S3 y retorna la URL pública
 * @param {Buffer} fileBuffer - Contenido del archivo
 * @param {String} fileName - Nombre del archivo
 * @param {String} mimeType - Tipo MIME del archivo
 * @returns {Promise<String>} URL pública del archivo
 */
const uploadToS3 = async (fileBuffer, fileName, mimeType) => {
  try {
    const timestamp = Date.now();
    const key = `contactos/${timestamp}-${fileName}`;

    const params = {
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: fileBuffer,
      ContentType: mimeType,
      ACL: 'public-read' // Hace el objeto público
    };

    const command = new PutObjectCommand(params);
    await s3Client.send(command);

    // Construir URL pública
    const publicUrl = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    
    return publicUrl;
  } catch (error) {
    console.error('Error al subir archivo a S3:', error);
    throw new Error('Error al subir la imagen a S3');
  }
};

module.exports = { uploadToS3 };
