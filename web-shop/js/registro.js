const form = document.getElementById("registerForm");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

// Mostrar / Ocultar contraseñas
document.getElementById("togglePassword").addEventListener("click", () => {
  passwordInput.type = passwordInput.type === "password" ? "text" : "password";
});
document
  .getElementById("toggleConfirmPassword")
  .addEventListener("click", () => {
    confirmPasswordInput.type =
      confirmPasswordInput.type === "password" ? "text" : "password";
  });

// Submit del formulario
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!nombre || !email || !password || !confirmPassword) {
    alert("Completa todos los campos");
    return;
  }

  if (password.length < 6) {
    alert("La contraseña debe tener mínimo 6 caracteres");
    return;
  }

  if (password !== confirmPassword) {
    alert("Las contraseñas no coinciden");
    return;
  }

  try {
    // Enviar datos al backend
    const res = await fetch("http://localhost:5001/api/auth/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || "Error en el registro");
      return;
    }

    // Guardar usuario en localStorage y forzar rol admin
    const userData = {
      id: data.usuario.id,
      nombre: data.usuario.nombre,
      email: data.usuario.email,
      role: "admin", // forzar que sea admin
    };
    localStorage.setItem("currentUser", JSON.stringify(userData));

    // Redirigir directamente a admin.html
    window.location.href = "admin.html";
  } catch (err) {
    console.error(err);
    alert("No se pudo registrar el usuario");
  }
});
