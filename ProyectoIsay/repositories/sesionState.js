let usuarioActual = null;

export function setUsuarioActual(usuario) {
  usuarioActual = usuario || null;
}

export function getUsuarioActual() {
  return usuarioActual;
}