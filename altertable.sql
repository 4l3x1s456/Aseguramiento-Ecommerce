-- Agrega columnas nuevas si no existen (ajusta tipos y nullable según tu diseño)
ALTER TABLE usuarios
  ADD COLUMN telefono VARCHAR(20) NULL,
  ADD COLUMN direccion VARCHAR(255) NULL,
  ADD COLUMN documento VARCHAR(50) NULL,
  ADD COLUMN fecha_nacimiento DATE NULL,
  ADD COLUMN genero VARCHAR(10) NULL,
  ADD COLUMN rol VARCHAR(30) NOT NULL DEFAULT 'usuario',
  ADD COLUMN estado TINYINT(1) NOT NULL DEFAULT 1;

-- Opcional: asegurar único en correo si no existe
ALTER TABLE usuarios
  ADD UNIQUE INDEX ux_usuarios_correo (correo);