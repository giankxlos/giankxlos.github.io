# MongoDB - E-Commerce Database

## Instalación de MongoDB

### Opción 1: Instalacion Local

#### Windows:

```bash
# Descargar desde https://www.mongodb.com/try/download/community
# Ejecutar el instalador y seguir las instrucciones
# MongoDB se instalará por defecto en: C:\Program Files\MongoDB\Server\X.X
```

#### macOS:

```bash
# Usando Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Iniciar el servicio
brew services start mongodb-community
```

#### Linux (Ubuntu):

```bash
sudo apt-get install -y mongodb

# Iniciar el servicio
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

### Opción 2: MongoDB Atlas (Nube - Recomendado para producción)

1. Ir a https://www.mongodb.com/cloud/atlas
2. Crear una cuenta gratuita
3. Crear un cluster
4. Obtener la string de conexión
5. Actualizar el archivo `.env` con la string de conexión

```env
MONGODB_URI=mongodb+srv://usuario:contraseña@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority
```

## Estructura de Colecciones

### 1. Usuarios (users)

```javascript
{
  _id: ObjectId,
  nombre: String,
  email: String,
  password: String,
  rol: String (enum: ['usuario', 'admin']),
  createdAt: Date,
  updatedAt: Date
}
```

**Índices recomendados:**

```javascript
db.users.createIndex({ email: 1 }, { unique: true });
```

### 2. Productos (products)

```javascript
{
  _id: ObjectId,
  nombre: String,
  descripcion: String,
  precio: Number,
  stock: Number,
  imagen: String,
  categoria: String,
  activo: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### 3. Órdenes (orders)

```javascript
{
  _id: ObjectId,
  usuarioId: ObjectId (referencia a users),
  items: [
    {
      productoId: ObjectId,
      cantidad: Number,
      precio: Number
    }
  ],
  total: Number,
  estado: String (enum: ['pendiente', 'enviado', 'entregado', 'cancelado']),
  fechaEntrega: Date,
  createdAt: Date
}
```

### 4. Carrito (cart)

```javascript
{
  _id: ObjectId,
  usuarioId: ObjectId (referencia a users),
  items: [
    {
      productoId: ObjectId,
      cantidad: Number
    }
  ],
  updatedAt: Date
}
```

## Conectar desde Node.js

### Instalación de dependencias:

```bash
npm install mongoose
npm install express
npm install dotenv
```

### Ejemplo de conexión:

```javascript
const mongoose = require("mongoose");

const mongoURI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/ecommerce";

mongoose
  .connect(mongoURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Conectado a MongoDB"))
  .catch((err) => console.log("Error:", err.message));
```

## Comandos útiles MongoDB

### Conectar a MongoDB desde terminal:

```bash
# Local
mongosh

# MongoDB Atlas
mongosh "mongodb+srv://usuario:contraseña@cluster.mongodb.net/ecommerce"
```

### Comandos básicos:

```javascript
// Ver bases de datos
show dbs

// Usar una base de datos
use ecommerce

// Ver colecciones
show collections

// Ver documentos
db.users.find()

// Insertar documento
db.users.insertOne({
  nombre: "Juan",
  email: "juan@example.com",
  password: "123456",
  rol: "usuario"
})

// Actualizar documento
db.users.updateOne(
  { _id: ObjectId("...") },
  { $set: { nombre: "Nuevo Nombre" } }
)

// Eliminar documento
db.users.deleteOne({ _id: ObjectId("...") })

// Contar documentos
db.users.countDocuments()

// Buscar con filtro
db.users.find({ rol: "admin" })
```

## Exportar e Importar datos

### Exportar:

```bash
# Exportar una colección
mongoexport --uri "mongodb://localhost:27017/ecommerce" \
  --collection users \
  --out users.json

# Exportar toda la base de datos
mongodump --uri "mongodb://localhost:27017/ecommerce" \
  --out backup/
```

### Importar:

```bash
# Importar una colección
mongoimport --uri "mongodb://localhost:27017/ecommerce" \
  --collection users \
  --file users.json

# Restaurar toda la base de datos
mongorestore --uri "mongodb://localhost:27017/ecommerce" \
  backup/
```

## Seguridad

### En desarrollo (local):

- Usar credenciales simples
- No exponer MONGODB_URI en el código

### En producción:

- Usar MongoDB Atlas con autenticación fuerte
- Implementar RBAC (Role-Based Access Control)
- Usar variables de entorno para almacenar credenciales
- Implementar validación de entrada
- Usar HTTPS para todas las conexiones

## Troubleshooting

### Puerto ocupado:

```bash
# Windows
netstat -ano | findstr :27017

# macOS/Linux
lsof -i :27017
```

### Conexión rechazada:

1. Verificar que MongoDB está corriendo: `mongosh`
2. Verificar la string de conexión en .env
3. Revisar logs de MongoDB

### Problema de autenticación en Atlas:

1. Verificar nombre de usuario y contraseña
2. Verificar que la IP está en la whitelist
3. Verificar que el cluster está activo

## Monitoreo y Optimización

### Ver estadísticas:

```javascript
db.stats();
db.users.stats();
```

### Ver índices:

```javascript
db.users.getIndexes();
```

### Mejorar performance:

- Crear índices en campos más consultados
- Usar proyecciones para limitar campos retornados
- Implementar paginación en resultados grandes
- Usar agregaciones cuando sea necesario
