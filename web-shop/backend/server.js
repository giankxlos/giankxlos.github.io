require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");

const app = express();
app.use(cors(), bodyParser.json(), bodyParser.urlencoded({ extended: true }));

const mongoURI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/ecommerce";
mongoose
  .connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✓ Conectado a MongoDB"))
  .catch((err) => console.log("✗ Error MongoDB:", err.message));

const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  rol: { type: String, enum: ["usuario", "admin"], default: "usuario" },
  createdAt: { type: Date, default: Date.now },
});

const ordenSchema = new mongoose.Schema({
  numeroOrden: { type: String, unique: true, required: true },
  cliente: {
    nombre: String,
    email: String,
    direccion: String,
    ciudad: String,
    codigoPostal: String,
  },
  items: [
    {
      id: Number,
      title: String,
      price: Number,
      quantity: Number,
      image: String,
    },
  ],
  total: Number,
  metodoPago: {
    type: String,
    enum: ["card", "paypal", "transfer", "cash", "crypto"],
    required: true,
  },
  estado: {
    type: String,
    enum: ["pendiente", "pagado", "enviado", "entregado", "cancelado"],
    default: "pendiente",
  },
  fecha: Date,
  timestamp: Number,
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);
const Orden = mongoose.model("Orden", ordenSchema);

const sendError = (res, code, msg) => res.status(code).json({ error: msg });
const sendSuccess = (res, msg, data) => res.json({ mensaje: msg, ...data });

app.post("/api/auth/registro", async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password)
      return sendError(res, 400, "Campos requeridos");
    if (await User.findOne({ email }))
      return sendError(res, 400, "Email registrado");
    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await new User({
      nombre,
      email,
      password: hashedPassword,
    }).save();
    res.status(201).json({
      usuario: { id: user._id, nombre: user.nombre, email: user.email },
    });
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return sendError(res, 400, "Email y contraseña requeridos");
    const user = await User.findOne({ email });
    if (!user) return sendError(res, 401, "Credenciales inválidas");
    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return sendError(res, 401, "Credenciales inválidas");
    const token = Buffer.from(user._id.toString()).toString("base64");
    res.json({
      token,
      usuario: {
        id: user._id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
    });
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.post("/api/ordenes", async (req, res) => {
  try {
    const {
      numeroOrden,
      cliente,
      items,
      total,
      metodoPago,
      estado,
      fecha,
      timestamp,
    } = req.body;
    if (!numeroOrden || !cliente || !items || !total)
      return sendError(res, 400, "Datos faltantes");
    const order = await new Orden({
      numeroOrden,
      cliente,
      items,
      total,
      metodoPago: metodoPago || "card",
      estado: estado || "pendiente",
      fecha: fecha || new Date(),
      timestamp: timestamp || Date.now(),
    }).save();
    res.status(201).json({ orden: order });
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.get("/api/ordenes", async (req, res) => {
  try {
    const ordenes = await Orden.find().sort({ createdAt: -1 });
    res.json({ total: ordenes.length, ordenes });
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.get("/api/ordenes/:numeroOrden", async (req, res) => {
  try {
    const orden = await Orden.findOne({ numeroOrden: req.params.numeroOrden });
    if (!orden) return sendError(res, 404, "Orden no encontrada");
    res.json(orden);
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.put("/api/ordenes/:numeroOrden", async (req, res) => {
  try {
    const orden = await Orden.findOneAndUpdate(
      { numeroOrden: req.params.numeroOrden },
      { estado: req.body.estado },
      { new: true },
    );
    if (!orden) return sendError(res, 404, "Orden no encontrada");
    res.json({ orden });
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.delete("/api/ordenes/:numeroOrden", async (req, res) => {
  try {
    const orden = await Orden.findOneAndDelete({
      numeroOrden: req.params.numeroOrden,
    });
    if (!orden) return sendError(res, 404, "Orden no encontrada");
    res.json({ orden });
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.post("/api/whatsapp/enviar", async (req, res) => {
  try {
    const { numeroTelefono, mensaje } = req.body;
    if (!numeroTelefono || !mensaje)
      return sendError(res, 400, "Teléfono y mensaje requeridos");
    res.json({ timestamp: new Date(), numeroTelefono, mensaje });
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.get("/api/usuarios", async (req, res) => {
  try {
    const usuarios = await User.find({}, { password: 0 });
    res.json(usuarios);
  } catch (error) {
    sendError(res, 500, error.message);
  }
});

app.get("/", (req, res) => {
  res.json({
    version: "2.0.0",
    endpoints: {
      auth: ["POST /api/auth/registro", "POST /api/auth/login"],
      ordenes: ["GET/POST/PUT/DELETE /api/ordenes"],
      whatsapp: ["POST /api/whatsapp/enviar"],
      usuarios: ["GET /api/usuarios"],
    },
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Error interno" });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () =>
  console.log(`🚀 Servidor: http://localhost:${PORT}\n📝 MongoDB: ${mongoURI}`),
);
