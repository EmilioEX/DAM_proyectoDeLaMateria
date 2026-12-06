import { getDatabase } from '../database/db';

export async function registrarUsuario({ correo, nombreCompleto, telefono, contrasena }) {
  const db = await getDatabase();

  const partes = nombreCompleto.trim().split(/\s+/);
  const nombre = partes[0] || '';
  // CAMBIO: Ya no asigna 'Sin apellido' cuando el usuario ingresa un solo nombre
  const apellido = partes.slice(1).join(' ') || '';

  const rolRow = await db.getFirstAsync(
    `SELECT id_rol FROM rol WHERE nombre_rol = 'Usuario' LIMIT 1;`
  );
  const idRol = rolRow ? rolRow.id_rol : 2;
  const telefonoLimpio = telefono && telefono.trim() !== '' ? telefono.trim() : null;

  const result = await db.runAsync(
    `INSERT INTO usuario (id_rol, nombre, apellido, correo, contrasena, telefono, creditos, estado)
     VALUES (?, ?, ?, ?, ?, ?, 8, 'activo');`,
    [idRol, nombre, apellido, correo.trim().toLowerCase(), contrasena, telefonoLimpio]
  );

  const nuevoId = result.lastInsertRowId;

  await db.runAsync(
    `INSERT INTO credito (id_usuario, tipo, cantidad)
     VALUES (?, 'ingreso', 8);`,
    [nuevoId]
  );

  await db.runAsync(
    `UPDATE usuario SET creditos = 8 WHERE id_usuario = ?;`,
    [nuevoId]
  );

  return nuevoId;
}

export async function iniciarSesion({ correo, contrasena }) {
  const db = await getDatabase();

  const usuario = await db.getFirstAsync(
    `SELECT u.id_usuario,
            u.id_rol,
            r.nombre_rol,
            u.nombre,
            CASE WHEN COALESCE(u.apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(u.apellido, '') END AS apellido,
            u.correo,
            u.contrasena,
            u.telefono,
            u.creditos,
            u.estado
     FROM usuario u
     INNER JOIN rol r ON u.id_rol = r.id_rol
     WHERE u.correo = ? LIMIT 1;`,
    [correo.trim().toLowerCase()]
  );

  if (!usuario) {
    throw new Error('CORREO_NO_EXISTE');
  }

  if (usuario.estado !== 'activo') {
    throw new Error('CUENTA_INACTIVA');
  }

  if (usuario.contrasena !== contrasena) {
    throw new Error('CONTRASENA_INCORRECTA');
  }

  return usuario;
}

export async function buscarUsuarioPorCorreo(correo) {
  const db = await getDatabase();
  return db.getFirstAsync(
    `SELECT id_usuario,
            id_rol,
            nombre,
            CASE WHEN COALESCE(apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(apellido, '') END AS apellido,
            correo,
            contrasena,
            telefono,
            creditos,
            estado
     FROM usuario
     WHERE correo = ? LIMIT 1;`,
    [correo.trim().toLowerCase()]
  );
}

export async function obtenerResumenPerfil(idUsuario) {
  const db = await getDatabase();
  return db.getFirstAsync(
    `SELECT u.nombre,
            CASE WHEN COALESCE(u.apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(u.apellido, '') END AS apellido,
            u.creditos,
            (SELECT COUNT(*) FROM servicio WHERE id_usuario = u.id_usuario) AS servicios_ofrecidos,
            (SELECT COUNT(*) FROM solicitud WHERE id_usuario = u.id_usuario) AS servicios_solicitados
     FROM usuario u
     WHERE u.id_usuario = ?;`,
    [idUsuario]
  );
}