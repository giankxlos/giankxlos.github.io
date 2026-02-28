// AGREGAR AL CARRITO
function addToCart(name, price) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart.push({
    name: name,
    price: price,
  });

  localStorage.setItem("cart", JSON.stringify(cart));

  alert("Producto agregado al carrito 🛒");
}

// REDIRECCIONES (opcional si usas botones con JS)
document.getElementById("loginBtn")?.addEventListener("click", () => {
  window.location.href = "login.html";
});

document.getElementById("registerBtn")?.addEventListener("click", () => {
  window.location.href = "registro.html";
});

document.getElementById("cartBtn")?.addEventListener("click", () => {
  window.location.href = "carrito.html";
});
