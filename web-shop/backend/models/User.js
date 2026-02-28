const User = require("./models/User");

// Ruta de registro
app.post("/register", async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    const nuevoUsuario = new User({
      nombre,
      email,
      password,
    });

    await nuevoUsuario.save();

    res.status(201).json({
      message: "Usuario registrado correctamente",
    });
  } catch (error) {
    res.status(400).json({
      message: "Error al registrar usuario",
      error: error.message,
    });
  }
});
