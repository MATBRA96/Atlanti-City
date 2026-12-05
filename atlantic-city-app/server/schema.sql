-- Ejecutar en SSMS con la conexión a tu instancia.
IF DB_ID('atlantic_city') IS NULL CREATE DATABASE atlantic_city;
GO
USE atlantic_city;
GO

IF OBJECT_ID('roles', 'U') IS NULL
CREATE TABLE roles (
  id_rol INT IDENTITY(1,1) PRIMARY KEY,
  nombre_rol NVARCHAR(30) NOT NULL UNIQUE
);

IF OBJECT_ID('usuarios', 'U') IS NULL
CREATE TABLE usuarios (
  id_usuario INT IDENTITY(1,1) PRIMARY KEY,
  nombre_usuario NVARCHAR(50) NOT NULL UNIQUE,
  hash_contrasena NVARCHAR(100) NOT NULL,
  nombres NVARCHAR(80) NOT NULL,
  apellidos NVARCHAR(80) NOT NULL,
  estado NVARCHAR(10) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo')),
  id_rol INT NOT NULL REFERENCES roles(id_rol)
);

IF OBJECT_ID('clientes', 'U') IS NULL
CREATE TABLE clientes (
  id_cliente INT IDENTITY(1,1) PRIMARY KEY,
  documento NVARCHAR(20) NOT NULL UNIQUE,
  nombres NVARCHAR(80) NOT NULL,
  apellidos NVARCHAR(80) NOT NULL,
  telefono NVARCHAR(20) NULL,
  correo NVARCHAR(120) NULL,
  direccion NVARCHAR(200) NULL,
  estado NVARCHAR(10) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo')),
  fecha_registro DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO
