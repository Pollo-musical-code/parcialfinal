# Cambios implementados: campo `contacto`

## 1. Base de datos

Ejecutar el script SQL antes de correr la aplicación:

```sql
-- Archivo: src/migration_contacto.sql
ALTER TABLE Clientes
ADD contacto NVARCHAR(255) NULL;
```

## 2. Backend (Node.js / Express)

### `src/controllers/cliente.controller.js`
- Normalización del campo `contacto` en `normalizeCliente()`.
- Función `validateContacto()`: retorna error si el valor tiene entre 1 y 4 caracteres.
- **`createCliente`**: valida `contacto` antes de insertar → HTTP 400 si falla.
- **`updateCliente`**: valida `contacto` si viene en el body → HTTP 400 si falla.

### `src/routes/cliente.routes.js`
- Swagger docs actualizados con el campo `contacto` en POST y PUT.

## 3. Frontend (Angular)

### `angular-app-noche/src/app/app.ts`
- Interfaz `Cliente` incluye `contacto?: string`.
- Interfaz `ClienteForm` incluye `contacto: string`.
- Método `validateContacto()`: muestra error si `contacto.length < 5 && > 0`.
- Validación en tiempo real (evento `input`) y antes de enviar el formulario.

### `angular-app-noche/src/app/app.html`
- Campo de texto para `contacto` en el formulario.
- Clase CSS `.error` y mensaje de error mostrados si la validación falla.
- Columna `Contacto` visible en la tabla de listado.

## Flujo funcional cubierto

| Requisito | Dónde |
|-----------|-------|
| Crear registro con contacto | Controller `createCliente` + formulario Angular |
| Editar contacto | Controller `updateCliente` + botón Editar en la tabla |
| Listar correctamente | Controller `getClientes` + columna en tabla |
| Error si < 5 caracteres | Backend (HTTP 400) + Frontend (mensaje inline) |

## Arrancar el proyecto

```bash
# Backend
cd Microservicios_Node_contacto
npm install
node src/server.js

# Frontend (otra terminal)
cd angular-app-noche
npm install
ng serve
```
