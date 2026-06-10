-- ============================================================
-- Migración: Agregar columna "contacto" a la tabla Clientes
-- Base de datos: UniversidadDB
-- ============================================================

-- 1. Agregar columna (NULL por compatibilidad con registros existentes)
ALTER TABLE Clientes
ADD contacto NVARCHAR(255) NULL;

-- 2. Verificar la columna agregada
-- SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE
-- FROM INFORMATION_SCHEMA.COLUMNS
-- WHERE TABLE_NAME = 'Clientes' AND COLUMN_NAME = 'contacto';

-- 3. (Opcional) Restricción: si deseas forzar mínimo 5 caracteres en la BD
-- ALTER TABLE Clientes
-- ADD CONSTRAINT CHK_Clientes_contacto_min5
--   CHECK (contacto IS NULL OR LEN(LTRIM(RTRIM(contacto))) >= 5);
