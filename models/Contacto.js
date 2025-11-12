const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Contacto = sequelize.define('Contacto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'El nombre no puede estar vacío'
      }
    }
  },
  apellidos: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Los apellidos no pueden estar vacíos'
      }
    }
  },
  correo: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Debe proporcionar un correo válido'
      },
      notEmpty: {
        msg: 'El correo no puede estar vacío'
      }
    }
  },
  fecha_nac: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isDate: {
        msg: 'Debe proporcionar una fecha válida'
      },
      notEmpty: {
        msg: 'La fecha de nacimiento no puede estar vacía'
      }
    }
  },
  foto_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: null
  }
}, {
  tableName: 'contactos',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Contacto;
