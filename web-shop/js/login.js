const form = document.getElementById("loginForm");
const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");

// Mostrar / Ocultar contraseña
togglePassword.addEventListener("click", () => {
  passwordInput.type = passwordInput.type === "password" ? "text" : "password";
});

// Submit del formulario
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    alert("Completa todos los campos");
    return;
  }

  try {
    // Llamada al backend
    const res = await fetch("http://localhost:5001/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Correo o contraseña incorrectos");
      return;
    }

    // Guardar datos del usuario en localStorage
    const userData = {
      id: data.usuario.id,
      nombre: data.usuario.nombre,
      email: data.usuario.email,
      role: data.usuario.rol, // "usuario" o "admin"
      token: data.token,
    };
    localStorage.setItem("currentUser", JSON.stringify(userData));

    // Redirigir al admin.html sin importar rol
    window.location.href = "admin.html";
  } catch (err) {
    console.error(err);
    alert("Error al iniciar sesión");
  }
});
