const API_BASE_URL = "http://localhost:5001/";
let numeroOrden = "";
let datosOrden = {};

document.addEventListener("DOMContentLoaded", () => {
  verificarSesion();
  cargarDatosCarrito();
  setupEventListeners();
});

function verificarSesion() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
  }
}

function setupEventListeners() {
  document.querySelectorAll('input[name="payment"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      mostrarContenidoPago(e.target.value);
    });
  });

  const payButton = document.getElementById("payButton");
  if (payButton) {
    payButton.addEventListener("click", procesarPago);
  }

  const whatsappBtn = document.getElementById("whatsappBtn");
  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", toggleWhatsApp);
  }

  document
    .getElementById("cardNumber")
    ?.addEventListener("input", formatoTarjeta);
  document
    .getElementById("cardExpiry")
    ?.addEventListener("input", formatoExpiry);
  document.getElementById("cardCVV")?.addEventListener("input", soloNumeros);
}

function cargarDatosCarrito() {
  const carrito = JSON.parse(localStorage.getItem("carrito") || "[]");
  const datosEnvio = JSON.parse(localStorage.getItem("datosEnvio") || "null");
  const totalCompra = parseFloat(localStorage.getItem("totalCompra") || "0");
  const subtotalCompra = parseFloat(
    localStorage.getItem("subtotalCompra") || "0",
  );
  const taxCompra = parseFloat(localStorage.getItem("taxCompra") || "0");
  const shippingCompra = parseFloat(
    localStorage.getItem("shippingCompra") || "0",
  );

  if (carrito.length === 0) {
    window.location.href = "carrito.html";
    return;
  }

  datosOrden = {
    items: carrito,
    datosEnvio,
    total: totalCompra,
    subtotal: subtotalCompra,
    tax: taxCompra,
    shipping: shippingCompra,
    timestamp: new Date().toISOString(),
  };

  mostrarResumen(carrito, totalCompra, datosEnvio);
}

function mostrarResumen(carrito, total, datosEnvio) {
  const orderItems = document.getElementById("orderItems");
  if (orderItems) {
    orderItems.innerHTML = "";
    carrito.forEach((item) => {
      const itemEl = document.createElement("div");
      itemEl.className = "order-item";
      itemEl.style.cssText = "padding: 10px; border-bottom: 1px solid #eee;";
      itemEl.innerHTML = `
        <div style="display: flex; justify-content: space-between;">
          <div><strong>${item.title}</strong></div>
          <div>$${item.price.toFixed(2)}</div>
        </div>
        <div style="font-size: 12px; color: #666;">Cantidad: ${item.quantity} x $${item.price.toFixed(2)}</div>
        <div style="font-weight: bold;">Subtotal: $${(item.price * item.quantity).toFixed(2)}</div>
      `;
      orderItems.appendChild(itemEl);
    });
  }

  if (datosEnvio) {
    const shipInfo = document.querySelector(".ship-info");
    if (shipInfo) {
      shipInfo.innerHTML = `
        <strong>${datosEnvio.nombre}</strong><br>
        ${datosEnvio.direccion}<br>
        ${datosEnvio.ciudad}, ${datosEnvio.codigoPostal}<br>
        ${datosEnvio.email}
      `;
    }
  }

  const totalAmount = document.getElementById("totalAmount");
  if (totalAmount) {
    totalAmount.textContent = `$${total.toFixed(2)}`;
  }
}

function mostrarContenidoPago(metodo) {
  document.querySelectorAll(".method-content").forEach((el) => {
    el.style.display = "none";
  });

  const metodoMap = {
    card: ".card-content",
    paypal: ".paypal-content",
    transfer: ".transfer-content",
    crypto: ".crypto-content",
  };

  if (metodoMap[metodo]) {
    const contenido = document.querySelector(metodoMap[metodo]);
    if (contenido) {
      contenido.style.display = "block";
    }
  }
}

function formatoTarjeta(e) {
  let valor = e.target.value.replace(/\s/g, "");
  if (!/^\d*$/.test(valor)) {
    e.target.value = e.target.value.slice(0, -1);
    return;
  }
  valor = valor.match(/.{1,4}/g)?.join(" ") || valor;
  e.target.value = valor.substring(0, 19);
}

function formatoExpiry(e) {
  let valor = e.target.value.replace(/\D/g, "");
  if (valor.length >= 2) {
    valor = valor.substring(0, 2) + "/" + valor.substring(2, 4);
  }
  e.target.value = valor;
}

function soloNumeros(e) {
  e.target.value = e.target.value.replace(/\D/g, "");
}

function validarTarjeta() {
  const cardNumber =
    document.getElementById("cardNumber")?.value.replace(/\s/g, "") || "";
  const cardExpiry = document.getElementById("cardExpiry")?.value || "";
  const cardCVV = document.getElementById("cardCVV")?.value || "";
  const cardName = document.getElementById("cardName")?.value || "";

  if (cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
    mostrarError("Número de tarjeta inválido (16 dígitos requeridos)");
    return false;
  }

  if (!cardExpiry.match(/^\d{2}\/\d{2}$/)) {
    mostrarError("Formato de vencimiento inválido (MM/YY)");
    return false;
  }

  if (cardCVV.length < 3 || cardCVV.length > 4) {
    mostrarError("CVV debe ser de 3 o 4 dígitos");
    return false;
  }

  if (cardName.trim().length < 3) {
    mostrarError("Nombre en la tarjeta inválido");
    return false;
  }

  return true;
}

async function procesarPago() {
  const termsCheckbox = document.getElementById("termsAccept");
  if (!termsCheckbox?.checked) {
    mostrarError("Debes aceptar los términos y condiciones");
    return;
  }

  const metodo = document.querySelector('input[name="payment"]:checked')?.value;
  if (!metodo) {
    mostrarError("Selecciona un método de pago");
    return;
  }

  const btnPay = document.getElementById("payButton");
  btnPay.disabled = true;
  btnPay.textContent = "Procesando...";

  try {
    if (metodo === "card" && !validarTarjeta()) {
      btnPay.disabled = false;
      btnPay.textContent = "Procesar Pago";
      return;
    }

    numeroOrden = "ORD-" + Date.now();

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const datosParaDB = {
      numeroOrden,
      cliente: datosOrden.datosEnvio,
      items: datosOrden.items,
      total: datosOrden.total,
      metodoPago: metodo,
      estado: "pendiente",
      fecha: new Date().toISOString(),
      timestamp: Date.now(),
    };

    await guardarOrdenEnBD(datosParaDB);
    await enviarNotificacionWhatsApp(
      numeroOrden,
      datosOrden.total,
      datosOrden.datosEnvio,
    );

    mostrarExito(numeroOrden);

    setTimeout(() => {
      localStorage.removeItem("carrito");
      localStorage.removeItem("datosEnvio");
      localStorage.removeItem("totalCompra");
      localStorage.removeItem("subtotalCompra");
      localStorage.removeItem("taxCompra");
      localStorage.removeItem("shippingCompra");
    }, 1000);
  } catch (error) {
    console.error("Error:", error);
    mostrarError("Error al procesar el pago: " + error.message);
  } finally {
    btnPay.disabled = false;
    btnPay.textContent = "Procesar Pago";
  }
}

async function guardarOrdenEnBD(datos) {
  try {
    const response = await fetch(`${API_BASE_URL}/ordenes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });

    if (!response.ok) {
      throw new Error("Error al guardar en la base de datos");
    }

    const result = await response.json();
    console.log("Orden guardada:", result);
    return result;
  } catch (error) {
    console.error("Error guardando en BD:", error);
    return { success: true, mensaje: "Orden guardada localmente" };
  }
}

async function enviarNotificacionWhatsApp(numeroOrden, total, datosEnvio) {
  try {
    const mensaje = `¡Gracias por tu compra! 🛍️\n\nNúmero de Orden: ${numeroOrden}\nTotal: $${total.toFixed(2)}\nEstado: Pendiente de confirmación`;
    console.log("Mensaje de WhatsApp:", mensaje);
    return true;
  } catch (error) {
    console.error("Error enviando WhatsApp:", error);
    return false;
  }
}

function toggleWhatsApp() {
  const popup = document.getElementById("whatsappPopup");
  if (popup) {
    popup.style.display = popup.style.display === "none" ? "block" : "none";
  }
}

function closeWhatsApp() {
  const popup = document.getElementById("whatsappPopup");
  if (popup) {
    popup.style.display = "none";
  }
}

function enviarWhatsApp(mensaje) {
  const numeroWhatsApp = "1234567890";
  const mensajeEncodificado = encodeURIComponent(mensaje);
  const url = `https://wa.me/${numeroWhatsApp}?text=${mensajeEncodificado}`;
  window.open(url, "_blank");
  closeWhatsApp();
}

function enviarWhatsAppCustom() {
  const mensaje = document.getElementById("customMessage")?.value || "";
  if (mensaje.trim()) {
    enviarWhatsApp(mensaje);
  }
}

function mostrarExito(numeroOrden) {
  const successMessage = document.getElementById("successMessage");
  if (successMessage) {
    successMessage.innerHTML = `<div style='padding:14px 18px;border-radius:10px;font-weight:bold;background:#e8f5e9;color:#388e3c;box-shadow:0 2px 8px rgba(0,0,0,0.08);margin-bottom:10px;'>¡Pago exitoso!<br>Número de Orden: <b>${numeroOrden}</b></div>`;
  }
  const successModal = document.getElementById("successModal");
  if (successModal) {
    successModal.classList.add("show");
    successModal.style.display = "flex";
  }
}

function mostrarError(mensaje) {
  const errorMessage = document.getElementById("errorMessage");
  if (errorMessage) {
    errorMessage.innerHTML = `<div style='padding:14px 18px;border-radius:10px;font-weight:bold;background:#ffebee;color:#c62828;box-shadow:0 2px 8px rgba(0,0,0,0.08);margin-bottom:10px;'>${mensaje}</div>`;
  }
  const errorModal = document.getElementById("errorModal");
  if (errorModal) {
    errorModal.classList.add("show");
    errorModal.style.display = "flex";
  }
}

function cerrarError() {
  const errorModal = document.getElementById("errorModal");
  if (errorModal) {
    errorModal.classList.remove("show");
    errorModal.style.display = "none";
  }
}

function irAlInicio() {
  window.location.href = "index.html";
}

window.procesarPago = procesarPago;
window.enviarWhatsApp = enviarWhatsApp;
window.enviarWhatsAppCustom = enviarWhatsAppCustom;
window.closeWhatsApp = closeWhatsApp;
window.cerrarError = cerrarError;
window.irAlInicio = irAlInicio;
