import { getDatabase } from '../database/db';

// Obtiene ficha completa del curso, sus habilidades y sus reseñas
export async function obtenerDetalleServicio(idServicio) {
  const db = await getDatabase();
  const id = Number(idServicio);

  const servicio = await db.getFirstAsync(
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
            TRIM(u.nombre || ' ' || CASE WHEN COALESCE(u.apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(u.apellido, '') END) AS creador,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion_promedio
     FROM servicio s
     INNER JOIN usuario u ON s.id_usuario = u.id_usuario
     INNER JOIN categoria c ON s.id_categoria = c.id_categoria
     LEFT JOIN solicitud sol ON sol.id_servicio = s.id_servicio
     LEFT JOIN intercambio inter ON inter.id_solicitud = sol.id_solicitud
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE s.id_servicio = ?
     GROUP BY s.id_servicio;`,
    [id]
  );

  if (!servicio) return null;

  const habilidades = await db.getAllAsync(
    `SELECT id_habilidad, nombre_habilidad, descripcion
     FROM habilidad
     WHERE id_categoria = ?
     ORDER BY id_habilidad ASC;`,
    [servicio.id_categoria]
  );

  const resenas = await db.getAllAsync(
    `SELECT cal.id_calificacion,
            cal.puntuacion,
            cal.comentario,
            cal.fecha_calificacion,
            TRIM(u.nombre || ' ' || CASE WHEN COALESCE(u.apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(u.apellido, '') END) AS autor
     FROM calificacion cal
     INNER JOIN usuario u ON cal.id_usuario = u.id_usuario
     INNER JOIN intercambio inter ON cal.id_intercambio = inter.id_intercambio
     INNER JOIN solicitud sol ON inter.id_solicitud = sol.id_solicitud
     WHERE sol.id_servicio = ?
     ORDER BY cal.fecha_calificacion DESC, cal.id_calificacion DESC;`,
    [id]
  );

  return { servicio, habilidades, resenas };
}

// Crea una solicitud de curso (el trigger trg_evitar_auto_solicitud bloquea auto-solicitudes)
export async function solicitarServicio({ idUsuario, idServicio, mensaje = 'Solicitud de curso' }) {
  const db = await getDatabase();

  const pendiente = await db.getFirstAsync(
    `SELECT id_solicitud FROM solicitud
     WHERE id_usuario = ? AND id_servicio = ? AND estado IN ('pendiente', 'aceptada')
     LIMIT 1;`,
    [Number(idUsuario), Number(idServicio)]
  );

  if (pendiente) {
    throw new Error('YA_SOLICITADO');
  }

  const res = await db.runAsync(
    `INSERT INTO solicitud (id_usuario, id_servicio, mensaje, estado)
     VALUES (?, ?, ?, 'pendiente');`,
    [Number(idUsuario), Number(idServicio), mensaje]
  );

  return res.lastInsertRowId;
}

// Guarda un reporte de problema
export async function crearReporte({ idUsuario, idServicio = null, motivo, descripcion }) {
  const db = await getDatabase();
  const res = await db.runAsync(
    `INSERT INTO reporte (id_usuario, id_servicio, motivo, descripcion, estado)
     VALUES (?, ?, ?, ?, 'pendiente');`,
    [Number(idUsuario), idServicio ? Number(idServicio) : null, motivo, descripcion.trim()]
  );
  return res.lastInsertRowId;
}

// Guarda una calificación/reseña si el usuario tiene un intercambio registrado en ese curso
export async function crearResena({ idUsuario, idServicio, puntuacion, comentario }) {
  const db = await getDatabase();

  const intercambio = await db.getFirstAsync(
    `SELECT inter.id_intercambio
     FROM intercambio inter
     INNER JOIN solicitud sol ON inter.id_solicitud = sol.id_solicitud
     WHERE sol.id_usuario = ? AND sol.id_servicio = ?
     ORDER BY inter.id_intercambio DESC
     LIMIT 1;`,
    [Number(idUsuario), Number(idServicio)]
  );

  if (!intercambio) {
    throw new Error('SIN_INTERCAMBIO');
  }

  const res = await db.runAsync(
    `INSERT INTO calificacion (id_intercambio, id_usuario, puntuacion, comentario)
     VALUES (?, ?, ?, ?);`,
    [intercambio.id_intercambio, Number(idUsuario), Number(puntuacion), comentario.trim()]
  );

  return res.lastInsertRowId;
}

// CAMBIO: Verifica si un curso específico está guardado en favoritos para el usuario
export async function esServicioFavorito({ idUsuario, idServicio }) {
  if (!idUsuario || !idServicio) return false;
  const db = await getDatabase();
  const row = await db.getFirstAsync(
    `SELECT 1 FROM favorito WHERE id_usuario = ? AND id_servicio = ? LIMIT 1;`,
    [Number(idUsuario), Number(idServicio)]
  );
  return Boolean(row);
}

// CAMBIO: Devuelve los IDs de todos los cursos marcados como favoritos por el usuario
export async function listarIdsFavoritosUsuario(idUsuario) {
  if (!idUsuario) return [];
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    `SELECT id_servicio FROM favorito WHERE id_usuario = ?;`,
    [Number(idUsuario)]
  );
  return rows.map((r) => r.id_servicio);
}

// Lista los cursos marcados como favoritos por el usuario
export async function listarFavoritosUsuario(idUsuario) {
  const db = await getDatabase();
  return db.getAllAsync(
    `SELECT s.id_servicio,
            s.nombre_servicio,
            s.duracion_horas,
            c.nombre_categoria,
            TRIM(u.nombre || ' ' || CASE WHEN COALESCE(u.apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(u.apellido, '') END) AS creador,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion_promedio
     FROM favorito f
     INNER JOIN servicio s ON f.id_servicio = s.id_servicio
     INNER JOIN usuario u ON s.id_usuario = u.id_usuario
     INNER JOIN categoria c ON s.id_categoria = c.id_categoria
     LEFT JOIN solicitud sol ON sol.id_servicio = s.id_servicio
     LEFT JOIN intercambio inter ON inter.id_solicitud = sol.id_solicitud
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE f.id_usuario = ?
     GROUP BY s.id_servicio
     ORDER BY f.fecha_agregado DESC;`,
    [Number(idUsuario)]
  );
}

// Agrega o quita un servicio de favoritos
export async function alternarFavorito({ idUsuario, idServicio }) {
  const db = await getDatabase();
  const existe = await db.getFirstAsync(
    `SELECT 1 FROM favorito WHERE id_usuario = ? AND id_servicio = ? LIMIT 1;`,
    [Number(idUsuario), Number(idServicio)]
  );

  if (existe) {
    await db.runAsync(
      `DELETE FROM favorito WHERE id_usuario = ? AND id_servicio = ?;`,
      [Number(idUsuario), Number(idServicio)]
    );
    return false;
  } else {
    await db.runAsync(
      `INSERT INTO favorito (id_usuario, id_servicio) VALUES (?, ?);`,
      [Number(idUsuario), Number(idServicio)]
    );
    return true;
  }
}

// Lista cursos creados por el instructor
export async function listarCursosImpartidos(idUsuario) {
  const db = await getDatabase();
  return db.getAllAsync(
    `SELECT s.id_servicio,
            s.nombre_servicio,
            s.duracion_horas,
            s.estado,
            c.nombre_categoria,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion_promedio
     FROM servicio s
     INNER JOIN categoria c ON s.id_categoria = c.id_categoria
     LEFT JOIN solicitud sol ON sol.id_servicio = s.id_servicio
     LEFT JOIN intercambio inter ON inter.id_solicitud = sol.id_solicitud
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE s.id_usuario = ?
     GROUP BY s.id_servicio
     ORDER BY s.id_servicio DESC;`,
    [Number(idUsuario)]
  );
}

// Lista solicitudes recibidas por el instructor
export async function listarSolicitudesRecibidas(idInstructor) {
  const db = await getDatabase();
  return db.getAllAsync(
    `SELECT sol.id_solicitud,
            sol.id_usuario AS id_solicitante,
            sol.id_servicio,
            sol.mensaje,
            sol.fecha_solicitud,
            sol.estado,
            s.nombre_servicio,
            s.duracion_horas,
            TRIM(u.nombre || ' ' || CASE WHEN COALESCE(u.apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(u.apellido, '') END) AS nombre_solicitante
     FROM solicitud sol
     INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
     INNER JOIN usuario u ON sol.id_usuario = u.id_usuario
     WHERE s.id_usuario = ? AND sol.estado = 'pendiente'
     ORDER BY sol.fecha_solicitud DESC;`,
    [Number(idInstructor)]
  );
}

// Acepta o rechaza una solicitud y actualiza créditos e intercambio
export async function responderSolicitud({ idSolicitud, accion }) {
  const db = await getDatabase();

  if (accion === 'rechazada') {
    await db.runAsync(
      `UPDATE solicitud SET estado = 'rechazada' WHERE id_solicitud = ?;`,
      [Number(idSolicitud)]
    );
    return;
  }

  const info = await db.getFirstAsync(
    `SELECT sol.id_solicitud,
            sol.id_usuario AS id_alumno,
            s.id_usuario AS id_instructor,
            s.duracion_horas
     FROM solicitud sol
     INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
     WHERE sol.id_solicitud = ? LIMIT 1;`,
    [Number(idSolicitud)]
  );

  if (!info) return;

  const creditosMovimiento = Math.max(1, Math.round(Number(info.duracion_horas)));

  await db.runAsync(
    `UPDATE solicitud SET estado = 'aceptada' WHERE id_solicitud = ?;`,
    [info.id_solicitud]
  );

  await db.runAsync(
    `INSERT INTO intercambio (id_solicitud, fecha_fin, horas_realizadas, estado)
     VALUES (?, datetime('now', 'localtime'), ?, 'completado');`,
    [info.id_solicitud, Number(info.duracion_horas)]
  );

  await db.runAsync(
    `UPDATE usuario SET creditos = MAX(0, creditos - ?) WHERE id_usuario = ?;`,
    [creditosMovimiento, info.id_alumno]
  );

  await db.runAsync(
    `UPDATE usuario SET creditos = creditos + ? WHERE id_usuario = ?;`,
    [creditosMovimiento, info.id_instructor]
  );

  await db.runAsync(
    `INSERT INTO credito (id_usuario, tipo, cantidad) VALUES (?, 'egreso', ?);`,
    [info.id_alumno, creditosMovimiento]
  );

  await db.runAsync(
    `INSERT INTO credito (id_usuario, tipo, cantidad) VALUES (?, 'ingreso', ?);`,
    [info.id_instructor, creditosMovimiento]
  );
}

// Lista cursos tomados o solicitados por el usuario
export async function listarCursosTomados(idUsuario) {
  const db = await getDatabase();
  return db.getAllAsync(
    `SELECT sol.id_solicitud,
            sol.estado AS estado_solicitud,
            s.id_servicio,
            s.nombre_servicio,
            s.duracion_horas,
            c.nombre_categoria,
            TRIM(u.nombre || ' ' || CASE WHEN COALESCE(u.apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(u.apellido, '') END) AS creador,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion_promedio
     FROM solicitud sol
     INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
     INNER JOIN usuario u ON s.id_usuario = u.id_usuario
     INNER JOIN categoria c ON s.id_categoria = c.id_categoria
     LEFT JOIN intercambio inter ON inter.id_solicitud = sol.id_solicitud
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE sol.id_usuario = ?
     GROUP BY sol.id_solicitud
     ORDER BY sol.fecha_solicitud DESC;`,
    [Number(idUsuario)]
  );
}

// Vincula cada movimiento de crédito con el nombre, calificación, categoría y creador del curso
export async function obtenerResumenCreditos(idUsuario) {
  const db = await getDatabase();
  const id = Number(idUsuario);

  const userRow = await db.getFirstAsync(
    `SELECT creditos FROM usuario WHERE id_usuario = ? LIMIT 1;`,
    [id]
  );

  const totales = await db.getFirstAsync(
    `SELECT COALESCE(SUM(CASE WHEN tipo = 'ingreso' THEN cantidad ELSE 0 END), 0) AS ganados,
            COALESCE(SUM(CASE WHEN tipo = 'egreso' THEN cantidad ELSE 0 END), 0) AS gastados
     FROM credito
     WHERE id_usuario = ?;`,
    [id]
  );

  const movimientosRaw = await db.getAllAsync(
    `SELECT id_credito, tipo, cantidad, fecha
     FROM credito
     WHERE id_usuario = ?
     ORDER BY fecha DESC, id_credito DESC;`,
    [id]
  );

  const intercambios = await db.getAllAsync(
    `SELECT inter.id_intercambio,
            inter.horas_realizadas,
            s.id_servicio,
            s.id_usuario AS id_instructor,
            sol.id_usuario AS id_alumno,
            s.nombre_servicio,
            s.duracion_horas,
            c.nombre_categoria,
            TRIM(u_inst.nombre || ' ' || CASE WHEN COALESCE(u_inst.apellido, '') = 'Sin apellido' THEN '' ELSE COALESCE(u_inst.apellido, '') END) AS creador,
            COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS calificacion_promedio,
            EXISTS(
              SELECT 1 FROM favorito f
              WHERE f.id_usuario = ? AND f.id_servicio = s.id_servicio
            ) AS es_favorito
     FROM intercambio inter
     INNER JOIN solicitud sol ON inter.id_solicitud = sol.id_solicitud
     INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
     INNER JOIN categoria c ON s.id_categoria = c.id_categoria
     INNER JOIN usuario u_inst ON s.id_usuario = u_inst.id_usuario
     LEFT JOIN calificacion cal ON cal.id_intercambio = inter.id_intercambio
     WHERE s.id_usuario = ? OR sol.id_usuario = ?
     GROUP BY inter.id_intercambio
     ORDER BY inter.id_intercambio DESC;`,
    [id, id, id]
  );

  const usados = new Set();
  const movimientos = movimientosRaw.map((mov) => {
    const esIngreso = mov.tipo === 'ingreso';

    let match = intercambios.find((item) => {
      if (usados.has(item.id_intercambio)) return false;
      const coincideRol = esIngreso ? item.id_instructor === id : item.id_alumno === id;
      const hrs = Math.max(1, Math.round(Number(item.horas_realizadas || item.duracion_horas)));
      return coincideRol && hrs === Number(mov.cantidad);
    });

    if (!match) {
      match = intercambios.find((item) => {
        if (usados.has(item.id_intercambio)) return false;
        return esIngreso ? item.id_instructor === id : item.id_alumno === id;
      });
    }

    if (match) {
      usados.add(match.id_intercambio);
    }

    return {
      ...mov,
      id_servicio: match?.id_servicio || null,
      nombre_servicio:
        match?.nombre_servicio || (esIngreso ? 'Créditos ganados' : 'Créditos utilizados'),
      duracion_horas: match?.duracion_horas || mov.cantidad,
      calificacion_promedio: match?.calificacion_promedio ?? 0,
      creador: match?.creador || null,
      nombre_categoria: match?.nombre_categoria || 'General',
      es_favorito: Boolean(match?.es_favorito),
    };
  });

  return {
    disponibles: userRow ? userRow.creditos : 0,
    ganados: totales ? totales.ganados : 0,
    gastados: totales ? totales.gastados : 0,
    movimientos,
  };
}

// Obtiene métricas personales para EstPersonales y Perfil
export async function obtenerEstadisticasPersonales(idUsuario) {
  const db = await getDatabase();
  const id = Number(idUsuario);

  const promRow = await db.getFirstAsync(
    `SELECT COALESCE(ROUND(AVG(cal.puntuacion), 1), 0) AS promedio
     FROM calificacion cal
     INNER JOIN intercambio inter ON cal.id_intercambio = inter.id_intercambio
     INNER JOIN solicitud sol ON inter.id_solicitud = sol.id_solicitud
     INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
     WHERE s.id_usuario = ?;`,
    [id]
  );

  const interRow = await db.getFirstAsync(
    `SELECT COUNT(*) AS total_intercambios,
            COALESCE(SUM(inter.horas_realizadas), 0) AS total_horas
     FROM intercambio inter
     INNER JOIN solicitud sol ON inter.id_solicitud = sol.id_solicitud
     INNER JOIN servicio s ON sol.id_servicio = s.id_servicio
     WHERE sol.id_usuario = ? OR s.id_usuario = ?;`,
    [id, id]
  );

  return {
    promedio: promRow ? promRow.promedio : 0,
    intercambios: interRow ? interRow.total_intercambios : 0,
    horas: interRow ? interRow.total_horas : 0,
  };
}