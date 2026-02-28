// admin.js

// PROTEGER ACCESO SOLO ADMIN
const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser || currentUser.role !== "admin") {
  alert("Acceso restringido ❌");
  window.location.href = "login.html";
}

// MOSTRAR SECCIONES
function showSection(id) {
  document.querySelectorAll(".section").forEach((sec) => {
    sec.classList.add("hidden");
  });
  document.getElementById(id).classList.remove("hidden");
}

// LOGOUT
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

// CARGAR DATOS DESDE MONGODB
async function loadData() {
  try {
    // Traer usuarios
    const resUsers = await fetch("http://localhost:5001/api/usuarios");
    const users = await resUsers.json();

    // Traer órdenes
    const resOrders = await fetch("http://localhost:5001/api/ordenes");
    const ordersData = await resOrders.json();
    const orders = ordersData.ordenes;

    // ACTUALIZAR DASHBOARD
    document.getElementById("totalUsers").textContent = users.length;
    document.getElementById("totalOrders").textContent = orders.length;

    let totalSales = 0;
    orders.forEach((order) => {
      totalSales += order.total || 0;
    });
    document.getElementById("totalSales").textContent = "S/ " + totalSales;

    // MOSTRAR USUARIOS
    const usersTable = document.getElementById("usersTable");
    usersTable.innerHTML = "";
    users.forEach((user) => {
      usersTable.innerHTML += `
        <tr>
          <td>${user.email}</td>
          <td>${user.rol}</td>
        </tr>
      `;
    });

    // MOSTRAR PEDIDOS
    const ordersTable = document.getElementById("ordersTable");
    ordersTable.innerHTML = "";
    orders.forEach((order) => {
      ordersTable.innerHTML += `
        <tr>
          <td>${order.cliente.nombre}</td>
          <td>S/ ${order.total}</td>
          <td>${order.metodoPago}</td>
        </tr>
      `;
    });
  } catch (err) {
    console.error(err);
    alert("Error al cargar datos del servidor");
  }
}

// Ejecutar al cargar la página
loadData();
