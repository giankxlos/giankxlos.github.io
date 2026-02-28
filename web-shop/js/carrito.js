let cart = JSON.parse(localStorage.getItem("cart")) || [];

const cartItemsContainer = document.getElementById("cartItems");
const totalElement = document.getElementById("total");
const payBtn = document.getElementById("payBtn");

function renderCart() {
  cartItemsContainer.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Tu carrito está vacío</p>";
    totalElement.textContent = "0.00";
    return;
  }

  cart.forEach((item, index) => {
    total += item.price;

    const div = document.createElement("div");
    div.classList.add("cart-item");
    div.innerHTML = `
      <span>${item.name} - S/ ${item.price}</span>
      <button onclick="removeItem(${index})">X</button>
    `;
    cartItemsContainer.appendChild(div);
  });

  totalElement.textContent = total.toFixed(2);
}

function removeItem(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

payBtn.addEventListener("click", () => {
  const paymentMethod = document.querySelector('input[name="payment"]:checked');

  if (cart.length === 0) {
    alert("Tu carrito está vacío");
    return;
  }

  if (!paymentMethod) {
    alert("Selecciona un método de pago");
    return;
  }

  switch (paymentMethod.value) {
    case "yape":
      alert("Pago con Yape 📱\nNúmero: 999 999 999");
      break;
    case "visa":
      alert("Pago con Visa 💳");
      break;
    case "mastercard":
      alert("Pago con MasterCard 💳");
      break;
    case "amex":
      alert("Pago con American Express 💳");
      break;
  }

  alert("Compra realizada con éxito 🎉");

  localStorage.removeItem("cart");
  cart = [];
  renderCart();
});

renderCart();
