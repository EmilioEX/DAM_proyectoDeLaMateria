import { getDatabase } from '../database/db';

const CORREO_ADMIN_ROOT = 'admin@upq.edu.mx';

// ==================== USUARIOS ====================

export async function listarUsuariosAdmin(filtro = '', esRoot = false) {
  const db = await getDatabase();
  const q = `%${filtro.trim().toLowerCase()}%`;

  // El Admin Root nunca aparece en la lista para evitar que sea modificado o dado de baja
  if (esRoot) {
    return db.getAllAsync(
      `SELECT u.id_usuario,
              u.id_rol,
              u.nombre,
              u.apellido,
              u.correo,
              u.telefono,
              u.creditos,
              u.fecha_registro,
              u.estado,
              r.nombre_rol
       FROM usuario u
       INNER JOIN rol r ON u.id_rol = r.id_rol
       WHERE LOWER(u.correo) != ?
         AND (LOWER(u.nombre || ' ' || u.apellido) LIKE ? OR LOWER(u.correo) LIKE ?)
       ORDER BY u.id_usuario ASC;`,
      [CORREO_ADMIN_ROOT, q, q]
    );
  }

  // Un administrador de segundo nivel solo puede ver cuentas con rol 'Usuario'
  return db.getAllAsync(
    `SELECT u.id_usuario,
            u.id_rol,
            u.nombre,
            u.apellido,
            u.correo,
            u.telefono,
            u.creditos,
            u.fecha_registro,
            u.estado,
            r.nombre_rol
     FROM usuario u
     INNER JOIN rol r ON u.id_rol = r.id_rol
     WHERE LOWER(u.correo) != ?
       AND LOWER(r.nombre_rol) = 'usuario'
       AND (LOWER(u.nombre || ' ' || u.apellido) LIKE ? OR LOWER(u.correo) LIKE ?)
     ORDER BY u.id_usuario ASC;`,
    [CORREO_ADMIN_ROOT, q, q]
  );
}

async function verificarPermisoSobreObjetivo(db, idUsuario, esRoot) {
  const objetivo = await db.getFirstAsync(
    `SELECT u.id_usuario, u.id_rol, u.correo, r.nombre_rol
     FROM usuario u
     INNER JOIN rol r ON u.id_rol = r.id_rol
     WHERE u.id_usuario = ? LIMIT 1;`,
    [Number(idUsuario)]
  );

  if (!objetivo) {
    throw new Error('El usuario seleccionado no existe.');
  }

  if ((objetivo.correo || '').trim().toLowerCase() === CORREO_ADMIN_ROOT) {
    throw new Error('La cuenta del Administrador Root está protegida y no puede modificarse.');
  }

  if (!esRoot && (objetivo.id_rol === 1 || (objetivo.nombre_rol || '').toLowerCase() === 'administrador')) {
    throw new Error('No tienes permisos para modificar otra cuenta de administrador.');
  }
}

export async function actualizarDatosUsuario({ idUsuario, nombre, apellido, telefono, esRoot = false }) {
  const db = await getDatabase();
  await verificarPermisoSobreObjetivo(db, idUsuario, esRoot);

  await db.runAsync(
    `UPDATE usuario
     SET nombre = ?, apellido = ?, telefono = ?
     WHERE id_usuario = ?;`,
    [nombre.trim(), apellido.trim(), telefono.trim(), Number(idUsuario)]
  );
}

export async function cambiarEstadoUsuario({ idUsuario, estado, esRoot = false }) {
  const db = await getDatabase();
  await verificarPermisoSobreObjetivo(db, idUsuario, esRoot);

  await db.runAsync(
    `UPDATE usuario SET estado = ? WHERE id_usuario = ?;`,
    [estado, Number(idUsuario)]
  );
}

export async function cambiarRolUsuario({ idUsuario, idRol, esRoot = false }) {
  const db = await getDatabase();
  if (!esRoot) {
    throw new Error('Solo el Administrador Root puede asignar o quitar permisos de administrador.');
  }
  await verificarPermisoSobreObjetivo(db, idUsuario, esRoot);

  await db.runAsync(
    `UPDATE usuario SET id_rol = ? WHERE id_usuario = ?;`,
    [Number(idRol), Number(idUsuario)]
  );
}

// ==================== SERVICIOS / CURSOS ====================

export async function listarServiciosAdmin(filtro = '') {
  const db = await getDatabase();
  const q = `%${filtro.trim().toLowerCase()}%`;
  return db.getAllAsync(
    `SELECT s.id_servicio,
            s.id_usuario,
            s.id_categoria,
            s.nombre_servicio,
            s.descripcion,
            s.duracion_horas,
            s.tipo_servicio,
            s.fecha_publicacion,
            s.estado,
            c.nombre_categoria,
            u.nombre || ' ' || u.apellido AS creador,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion_promedio
     FROM servicio s
     INNER JOIN usuario u ON s.id_usuario = u.id_usuario
     INNER JOIN categoria c ON s.id_categoria = c.id_categoria
     LEFT JOIN solicitud sol ON sol.id_servicio = s.id_servicio
     LEFT JOIN intercambio inter ON inter.id_solicitud = sol.id_solicitud
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE LOWER(s.nombre_servicio) LIKE ?
        OR LOWER(c.nombre_categoria) LIKE ?
        OR LOWER(u.nombre || ' ' || u.apellido) LIKE ?
     GROUP BY s.id_servicio
     ORDER BY s.id_servicio DESC;`,
    [q, q, q]
  );
}

export async function actualizarServicioAdmin({ idServicio, nombreServicio, duracionHoras, estado }) {
  const db = await getDatabase();
  const horas = Number(duracionHoras);

  if (!Number.isInteger(horas) || horas < 1 || horas > 48) {
    throw new Error('La duración debe ser un número entero entre 1 y 48 horas.');
  }

  await db.runAsync(
    `UPDATE servicio
     SET nombre_servicio = ?, duracion_horas = ?, estado = ?
     WHERE id_servicio = ?;`,
    [nombreServicio.trim(), horas, estado, Number(idServicio)]
  );
}

export async function cambiarEstadoServicio({ idServicio, estado }) {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE servicio SET estado = ? WHERE id_servicio = ?;`,
    [estado, Number(idServicio)]
  );
}

// ==================== CATEGORÍAS ====================

export async function listarCategoriasAdmin(filtro = '') {
  const db = await getDatabase();
  const q = `%${filtro.trim().toLowerCase()}%`;
  return db.getAllAsync(
    `SELECT id_categoria, nombre_categoria, descripcion, estado
     FROM categoria
     WHERE LOWER(nombre_categoria) LIKE ?
     ORDER BY id_categoria ASC;`,
    [q]
  );
}

export async function crearCategoriaAdmin({ nombreCategoria, descripcion }) {
  const db = await getDatabase();
  const res = await db.runAsync(
    `INSERT INTO categoria (nombre_categoria, descripcion, estado)
     VALUES (?, ?, 'activa');`,
    [nombreCategoria.trim(), descripcion.trim()]
  );
  return res.lastInsertRowId;
}

export async function actualizarCategoriaAdmin({ idCategoria, nombreCategoria, descripcion }) {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE categoria
     SET nombre_categoria = ?, descripcion = ?
     WHERE id_categoria = ?;`,
    [nombreCategoria.trim(), descripcion.trim(), Number(idCategoria)]
  );
}

export async function eliminarCategoriaAdmin(idCategoria) {
  const db = await getDatabase();
  const usada = await db.getFirstAsync(
    `SELECT COUNT(*) AS total FROM servicio WHERE id_categoria = ?;`,
    [Number(idCategoria)]
  );

  if (usada && usada.total > 0) {
    await db.runAsync(
      `UPDATE categoria SET estado = 'inactiva' WHERE id_categoria = ?;`,
      [Number(idCategoria)]
    );
    return 'DESACTIVADA';
  }

  await db.runAsync(
    `DELETE FROM categoria WHERE id_categoria = ?;`,
    [Number(idCategoria)]
  );
  return 'ELIMINADA';
}

// ==================== HISTORIAL Y DASHBOARD ====================

export async function obtenerHistorialUsuarioAdmin(idUsuario) {
  const db = await getDatabase();
  let usuario = null;

  if (idUsuario) {
    usuario = await db.getFirstAsync(
      `SELECT id_usuario, nombre, apellido, correo, creditos FROM usuario WHERE id_usuario = ? LIMIT 1;`,
      [Number(idUsuario)]
    );
  }
  if (!usuario) {
    usuario = await db.getFirstAsync(
      `SELECT id_usuario, nombre, apellido, correo, creditos FROM usuario ORDER BY id_usuario ASC LIMIT 1;`
    );
  }
  if (!usuario) return null;

  const id = usuario.id_usuario;

  const creados = await db.getAllAsync(
    `SELECT s.id_servicio,
            s.nombre_servicio,
            s.duracion_horas,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion
     FROM servicio s
     LEFT JOIN solicitud sol ON sol.id_servicio = s.id_servicio
     LEFT JOIN intercambio inter ON inter.id_solicitud = sol.id_solicitud
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE s.id_usuario = ?
     GROUP BY s.id_servicio
     ORDER BY s.id_servicio DESC;`,
    [id]
  );

  const realizados = await db.getAllAsync(
    `SELECT s.id_servicio,
            s.nombre_servicio,
            s.duracion_horas,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion
     FROM solicitud sol
     INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
     LEFT JOIN intercambio inter ON inter.id_solicitud = sol.id_solicitud
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE sol.id_usuario = ?
     GROUP BY sol.id_solicitud
     ORDER BY sol.id_solicitud DESC;`,
    [id]
  );

  const favoritos = await db.getAllAsync(
    `SELECT s.id_servicio,
            s.nombre_servicio,
            s.duracion_horas,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion
     FROM favorito f
     INNER JOIN servicio s ON f.id_servicio = s.id_servicio
     LEFT JOIN solicitud sol ON sol.id_servicio = s.id_servicio
     LEFT JOIN intercambio inter ON inter.id_solicitud = sol.id_solicitud
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE f.id_usuario = ?
     GROUP BY s.id_servicio
     ORDER BY f.fecha_agregado DESC;`,
    [id]
  );

  return { usuario, creados, realizados, favoritos };
}

export async function obtenerDashboardAdmin(idUsuario = null) {
  const db = await getDatabase();

  if (idUsuario) {
    const id = Number(idUsuario);
    const user = await db.getFirstAsync(
      `SELECT id_usuario, nombre, apellido, correo FROM usuario WHERE id_usuario = ? LIMIT 1;`,
      [id]
    );
    const realizados = await db.getFirstAsync(
      `SELECT COUNT(*) AS total FROM intercambio inter
       INNER JOIN solicitud sol ON inter.id_solicitud = sol.id_solicitud
       WHERE sol.id_usuario = ?;`,
      [id]
    );
    const creados = await db.getFirstAsync(
      `SELECT COUNT(*) AS total FROM servicio WHERE id_usuario = ?;`,
      [id]
    );
    const creditos = await db.getFirstAsync(
      `SELECT COALESCE(SUM(cantidad), 0) AS total FROM credito WHERE id_usuario = ? AND tipo = 'ingreso';`,
      [id]
    );
    const promedio = await db.getFirstAsync(
      `SELECT COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS avg_cal
       FROM calificacion cal
       INNER JOIN intercambio inter ON cal.id_intercambio = inter.id_intercambio
       INNER JOIN solicitud sol ON inter.id_solicitud = sol.id_solicitud
       INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
       WHERE s.id_usuario = ?;`,
      [id]
    );

    return {
      tituloUsuario: user ? `${user.nombre} ${user.apellido}` : 'Usuario',
      cursosRealizados: realizados?.total || 0,
      cursosCreados: creados?.total || 0,
      creditosGanados: creditos?.total || 0,
      promedioCalificacion: promedio?.avg_cal || 0,
    };
  }

  const realizados = await db.getFirstAsync(`SELECT COUNT(*) AS total FROM intercambio;`);
  const creados = await db.getFirstAsync(`SELECT COUNT(*) AS total FROM servicio;`);
  const creditos = await db.getFirstAsync(
    `SELECT COALESCE(SUM(cantidad), 0) AS total FROM credito WHERE tipo = 'ingreso';`
  );
  const promedio = await db.getFirstAsync(
    `SELECT COALESCE(ROUND(AVG(puntuacion), 1), 0) AS avg_cal FROM calificacion;`
  );

  return {
    tituloUsuario: 'Resumen Global del Sistema',
    cursosRealizados: realizados?.total || 0,
    cursosCreados: creados?.total || 0,
    creditosGanados: creditos?.total || 0,
    promedioCalificacion: promedio?.avg_cal || 0,
  };
}

// ==================== REPORTES ====================

export async function listarReportesAdmin(filtro = '') {
  const db = await getDatabase();
  const q = `%${filtro.trim().toLowerCase()}%`;
  return db.getAllAsync(
    `SELECT r.id_reporte,
            r.motivo,
            r.descripcion,
            r.estado,
            u.nombre || ' ' || u.apellido AS autor,
            s.nombre_servicio
     FROM reporte r
     INNER JOIN usuario u ON r.id_usuario = u.id_usuario
     LEFT JOIN servicio s ON r.id_servicio = s.id_servicio
     WHERE LOWER(r.motivo) LIKE ?
        OR LOWER(r.descripcion) LIKE ?
        OR LOWER(u.nombre || ' ' || u.apellido) LIKE ?
     ORDER BY r.id_reporte DESC;`,
    [q, q, q]
  );
}

export async function eliminarReporteAdmin(idReporte) {
  const db = await getDatabase();
  await db.runAsync(
    `DELETE FROM reporte WHERE id_reporte = ?;`,
    [Number(idReporte)]
  );
}

export async function generarReportePersonalizado({
  categoria = 'Todas',
  estadosSolicitud = ['Aceptadas', 'Rechazadas', 'Pendientes'],
}) {
  const db = await getDatabase();

  const estadosMap = {
    Aceptadas: 'aceptada',
    Rechazadas: 'rechazada',
    Pendientes: 'pendiente',
  };
  const estadosSql = estadosSolicitud
    .map((e) => estadosMap[e])
    .filter(Boolean);

  const placeholders = estadosSql.length > 0 ? estadosSql.map(() => '?').join(',') : "'aceptada','rechazada','pendiente'";
  const params = estadosSql.length > 0 ? [...estadosSql] : [];

  let filtroCat = '';
  if (categoria && categoria !== 'Todas') {
    filtroCat = ' AND LOWER(c.nombre_categoria) = LOWER(?)';
    params.push(categoria);
  }

  const solicitudes = await db.getAllAsync(
    `SELECT sol.id_solicitud,
            sol.estado,
            sol.fecha_solicitud,
            s.nombre_servicio,
            s.duracion_horas,
            c.nombre_categoria,
            u.nombre || ' ' || u.apellido AS solicitante
     FROM solicitud sol
     INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
     INNER JOIN categoria c ON s.id_categoria = c.id_categoria
     INNER JOIN usuario u ON sol.id_usuario = u.id_usuario
     WHERE sol.estado IN (${placeholders}) ${filtroCat}
     ORDER BY sol.fecha_solicitud DESC;`,
    params
  );

  const usuarios = await db.getFirstAsync(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN estado = 'activo' THEN 1 ELSE 0 END) AS activos,
            SUM(CASE WHEN estado = 'inactivo' THEN 1 ELSE 0 END) AS inactivos
     FROM usuario;`
  );

  const creditos = await db.getFirstAsync(
    `SELECT COALESCE(SUM(CASE WHEN tipo = 'ingreso' THEN cantidad ELSE 0 END), 0) AS ganados,
            COALESCE(SUM(CASE WHEN tipo = 'egreso' THEN cantidad ELSE 0 END), 0) AS gastados
     FROM credito;`
  );

  const calif = await db.getFirstAsync(
    `SELECT COALESCE(ROUND(AVG(puntuacion), 1), 0) AS promedio FROM calificacion;`
  );

  const totalHoras = solicitudes.reduce((acc, item) => acc + Number(item.duracion_horas || 0), 0);

  return {
    totalSolicitudes: solicitudes.length,
    totalHoras,
    creditosGanados: creditos?.ganados || 0,
    creditosGastados: creditos?.gastados || 0,
    promedioCalificacion: calif?.promedio || 0,
    usuariosActivos: usuarios?.activos || 0,
    usuariosInactivos: usuarios?.inactivos || 0,
    detalleCursos: solicitudes,
  };
}