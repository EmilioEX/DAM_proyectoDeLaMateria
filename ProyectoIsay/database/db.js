import * as SQLite from 'expo-sqlite';

const DB_NAME = 'banco_tiempo_talento.db';

export async function getDatabase() {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  return db;
}

export async function initDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS rol (
      id_rol INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_rol TEXT NOT NULL UNIQUE,
      descripcion TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS usuario (
      id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
      id_rol INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      apellido TEXT NOT NULL,
      correo TEXT NOT NULL UNIQUE,
      contrasena TEXT NOT NULL,
      telefono TEXT NULL,
      fecha_registro TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      creditos INTEGER NOT NULL DEFAULT 0 CHECK (creditos >= 0),
      estado TEXT NOT NULL DEFAULT 'activo',
      FOREIGN KEY (id_rol) REFERENCES rol(id_rol)
    );

    CREATE TABLE IF NOT EXISTS categoria (
      id_categoria INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre_categoria TEXT NOT NULL UNIQUE,
      descripcion TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'activa'
    );

    CREATE TABLE IF NOT EXISTS habilidad (
      id_habilidad INTEGER PRIMARY KEY AUTOINCREMENT,
      id_categoria INTEGER NOT NULL,
      nombre_habilidad TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS servicio (
      id_servicio INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      id_categoria INTEGER NOT NULL,
      nombre_servicio TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      duracion_horas REAL NOT NULL CHECK (duracion_horas > 0),
      tipo_servicio TEXT NOT NULL,
      fecha_publicacion TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      estado TEXT NOT NULL DEFAULT 'activo',
      FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
      FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria)
    );

    CREATE TABLE IF NOT EXISTS favorito (
      id_usuario INTEGER NOT NULL,
      id_servicio INTEGER NOT NULL,
      fecha_agregado TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      PRIMARY KEY (id_usuario, id_servicio),
      FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
      FOREIGN KEY (id_servicio) REFERENCES servicio(id_servicio) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS solicitud (
      id_solicitud INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      id_servicio INTEGER NOT NULL,
      mensaje TEXT NULL,
      fecha_solicitud TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      estado TEXT NOT NULL DEFAULT 'pendiente',
      FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
      FOREIGN KEY (id_servicio) REFERENCES servicio(id_servicio) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS intercambio (
      id_intercambio INTEGER PRIMARY KEY AUTOINCREMENT,
      id_solicitud INTEGER NOT NULL UNIQUE,
      fecha_inicio TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      fecha_fin TEXT NULL,
      horas_realizadas REAL NOT NULL CHECK (horas_realizadas > 0),
      estado TEXT NOT NULL DEFAULT 'en_proceso',
      FOREIGN KEY (id_solicitud) REFERENCES solicitud(id_solicitud) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS calificacion (
      id_calificacion INTEGER PRIMARY KEY AUTOINCREMENT,
      id_intercambio INTEGER NOT NULL,
      id_usuario INTEGER NOT NULL,
      puntuacion INTEGER NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
      comentario TEXT NULL,
      fecha_calificacion TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (id_intercambio) REFERENCES intercambio(id_intercambio) ON DELETE CASCADE,
      FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
      UNIQUE (id_intercambio, id_usuario)
    );

    CREATE TABLE IF NOT EXISTS credito (
      id_credito INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      tipo TEXT NOT NULL,
      cantidad INTEGER NOT NULL CHECK (cantidad > 0),
      fecha TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reporte (
      id_reporte INTEGER PRIMARY KEY AUTOINCREMENT,
      id_usuario INTEGER NOT NULL,
      id_servicio INTEGER NULL,
      motivo TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'pendiente',
      FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario) ON DELETE CASCADE,
      FOREIGN KEY (id_servicio) REFERENCES servicio(id_servicio) ON DELETE SET NULL
    );

    CREATE TRIGGER IF NOT EXISTS trg_evitar_auto_solicitud
    BEFORE INSERT ON solicitud
    FOR EACH ROW
    WHEN (SELECT id_usuario FROM servicio WHERE id_servicio = NEW.id_servicio) = NEW.id_usuario
    BEGIN
      SELECT RAISE(ABORT, 'Error: No puedes solicitar un servicio creado por ti mismo.');
    END;
  `);

  const rolesExistentes = await db.getAllAsync('SELECT id_rol FROM rol LIMIT 1;');
  if (rolesExistentes.length === 0) {
    await db.execAsync(`
      INSERT OR IGNORE INTO rol (nombre_rol, descripcion) VALUES
        ('Administrador', 'Control total de la plataforma'),
        ('Usuario', 'Miembro regular de la comunidad');

      INSERT OR IGNORE INTO usuario (id_rol, nombre, apellido, correo, contrasena, creditos) VALUES
        (2, 'Uriel', 'Manzano', 'uriel@upq.edu.mx', 'hash_seguro_123', 10),
        (2, 'Jennyfer', 'Santos', 'jennyfer@upq.edu.mx', 'hash_seguro_456', 5),
        (1, 'Admin', 'UPQ', 'admin@upq.edu.mx', 'hash_admin_789', 0);

      INSERT OR IGNORE INTO categoria (nombre_categoria, descripcion) VALUES
        ('Tecnología', 'Desarrollo de software, diseño y hardware'),
        ('Música', 'Clases de instrumentos, canto y teoría musical');

      INSERT OR IGNORE INTO habilidad (id_categoria, nombre_habilidad, descripcion) VALUES
        (1, 'Desarrollo en React Native', 'Creación de interfaces móviles'),
        (2, 'Guitarra Sierreña', 'Dominio de requintos y acordes');

      INSERT OR IGNORE INTO servicio (id_usuario, id_categoria, nombre_servicio, descripcion, duracion_horas, tipo_servicio) VALUES
        (1, 2, 'Introducción a la Docerola', 'Aprende bajeos y ritmos del regional mexicano', 1.50, 'Presencial'),
        (2, 1, 'Asesoría en Frontend', 'Resolución de dudas sobre componentes', 2.00, 'Virtual');

      INSERT OR IGNORE INTO favorito (id_usuario, id_servicio) VALUES
        (1, 2),
        (2, 1);

      INSERT OR IGNORE INTO solicitud (id_usuario, id_servicio, mensaje, estado) VALUES
        (2, 1, 'Me gustaría tomar la clase presencial este viernes', 'aceptada');

      INSERT OR IGNORE INTO intercambio (id_solicitud, horas_realizadas, estado) VALUES
        (1, 1.50, 'completado');

      INSERT OR IGNORE INTO calificacion (id_intercambio, id_usuario, puntuacion, comentario) VALUES
        (1, 2, 5, 'Excelente clase, muy clara y paciente.');

      INSERT OR IGNORE INTO credito (id_usuario, tipo, cantidad) VALUES
        (1, 'ingreso', 2),
        (2, 'egreso', 2);

      INSERT OR IGNORE INTO reporte (id_usuario, id_servicio, motivo, descripcion) VALUES
        (1, NULL, 'Falla en aplicación', 'La pantalla de dashboard no carga los gráficos');
    `);
  }

  return db;
}