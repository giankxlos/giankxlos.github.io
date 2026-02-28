const mongoose = require("mongoose");

const baseFields = {
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
};

const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  rol: { type: String, enum: ["usuario", "admin"], default: "usuario" },
  ...baseFields,
});

const productSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  descripcion: { type: String, required: true },
  precio: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  imagen: String,
  categoria: { type: String, required: true },
  activo: { type: Boolean, default: true },
  ...baseFields,
});

const orderSchema = new mongoose.Schema({
  usuarioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  items: [
    {
      productoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
      cantidad: { type: Number, required: true, min: 1 },
      precio: Number,
    },
  ],
  total: { type: Number, required: true },
  estado: {
    type: String,
    enum: ["pendiente", "confirmado", "enviado", "entregado", "cancelado"],
    default: "pendiente",
  },
  direccionEnvio: {
    calle: String,
    ciudad: String,
    codigoPostal: String,
    pais: String,
  },
  fechaEnvio: Date,
  fechaEntrega: Date,
  ...baseFields,
});

const cartSchema = new mongoose.Schema({
  usuarioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  items: [
    {
      productoId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      cantidad: { type: Number, min: 1 },
    },
  ],
  ...baseFields,
});

const reviewSchema = new mongoose.Schema({
  usuarioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  productoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  calificacion: { type: Number, required: true, min: 1, max: 5 },
  comentario: { type: String, required: true },
  helpful: { type: Number, default: 0 },
  ...baseFields,
});

const categorySchema = new mongoose.Schema({
  nombre: { type: String, required: true, unique: true },
  descripcion: String,
  imagen: String,
  activa: { type: Boolean, default: true },
  ...baseFields,
});

const couponSchema = new mongoose.Schema({
  codigo: { type: String, required: true, unique: true },
  descuento: { type: Number, required: true },
  tipoDescuento: {
    type: String,
    enum: ["porcentaje", "cantidad"],
    default: "porcentaje",
  },
  uso: { type: Number, default: 0 },
  maximoUsos: Number,
  fechaExpiracion: Date,
  activo: { type: Boolean, default: true },
  ...baseFields,
});

module.exports = {
  userSchema,
  productSchema,
  orderSchema,
  cartSchema,
  reviewSchema,
  categorySchema,
  couponSchema,
};
