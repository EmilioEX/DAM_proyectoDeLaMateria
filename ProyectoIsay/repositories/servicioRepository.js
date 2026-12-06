import { getDatabase } from '../database/db';

// Lista todas las categorías activas
export async function listarCategoriasActivas() {
  const db = await getDatabase();
  return db.getAllAsync(
    `SELECT id_categoria, nombre_categoria, descripcion, estado
     FROM categoria
     WHERE estado = 'activa'
     ORDER BY nombre_categoria ASC;`
  );
}

// Lista todos los servicios activos con creador, categoría y calificación promedio
export async function listarServiciosActivos() {
  const db = await getDatabase();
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
     WHERE s.estado = 'activo'
     GROUP BY s.id_servicio
     ORDER BY s.fecha_publicacion DESC, s.id_servicio DESC;`
  );
}

// Lista los servicios activos filtrados por una categoría específica
export async function listarServiciosPorCategoria(idCategoria) {
  const db = await getDatabase();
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
     WHERE s.estado = 'activo' AND s.id_categoria = ?
     GROUP BY s.id_servicio
     ORDER BY s.fecha_publicacion DESC, s.id_servicio DESC;`,
    [Number(idCategoria)]
  );
}

// Obtiene el nombre y descripción de una categoría por su ID
export async function obtenerCategoriaPorId(idCategoria) {
  const db = await getDatabase();
  return db.getFirstAsync(
    `SELECT id_categoria, nombre_categoria, descripcion, estado
     FROM categoria
     WHERE id_categoria = ? LIMIT 1;`,
    [Number(idCategoria)]
  );
}

// Publica un nuevo servicio/curso y registra su habilidad asociada
export async function crearServicio({
  idUsuario,
  nombreServicio,
  nombreCategoria,
  habilidades,
  duracionHoras,
  tipoServicio = 'Virtual',
}) {
  const db = await getDatabase();

  const catLimpia = nombreCategoria.trim();
  let categoriaRow = await db.getFirstAsync(
    `SELECT id_categoria FROM categoria WHERE LOWER(nombre_categoria) = LOWER(?) LIMIT 1;`,
    [catLimpia]
  );

  let idCategoria;
  if (categoriaRow) {
    idCategoria = categoriaRow.id_categoria;
  } else {
    const resCat = await db.runAsync(
      `INSERT INTO categoria (nombre_categoria, descripcion, estado)
       VALUES (?, ?, 'activa');`,
      [catLimpia, `Cursos y servicios de ${catLimpia}`]
    );
    idCategoria = resCat.lastInsertRowId;
  }

  const descripcionTexto = habilidades && habilidades.trim() !== ''
    ? habilidades.trim()
    : `Curso de ${nombreServicio.trim()}`;

  const resServicio = await db.runAsync(
    `INSERT INTO servicio (id_usuario, id_categoria, nombre_servicio, descripcion, duracion_horas, tipo_servicio, estado)
     VALUES (?, ?, ?, ?, ?, ?, 'activo');`,
    [
      Number(idUsuario),
      Number(idCategoria),
      nombreServicio.trim(),
      descripcionTexto,
      Number(duracionHoras),
      tipoServicio,
    ]
  );

  await db.runAsync(
    `INSERT INTO habilidad (id_categoria, nombre_habilidad, descripcion)
     VALUES (?, ?, ?);`,
    [Number(idCategoria), nombreServicio.trim(), descripcionTexto]
  );

  return resServicio.lastInsertRowId;
}