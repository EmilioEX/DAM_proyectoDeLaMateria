import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert } from 'react-native';
import { Pantalla, EncabezadoAdmin, Panel, Buscador, Chip, Tarjeta, Avatar, Boton, C, T } from '../components';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useSesion } from '../app/_layout';
import {
    listarUsuariosAdmin,
    actualizarDatosUsuario,
    cambiarEstadoUsuario,
    cambiarRolUsuario,
} from '../repositories/adminRepository';

export default function GestionarUsuario() {
    const router = useRouter();
    const { q } = useLocalSearchParams();
    const { usuario } = useSesion();

    // CAMBIO: Identifica si la sesión activa pertenece al Administrador Root
    const esRoot = (usuario?.correo || '').trim().toLowerCase() === 'admin@upq.edu.mx';

    const [busqueda, setBusqueda] = useState(q ? String(q) : '');
    const [usuarios, setUsuarios] = useState([]);
    const [seleccionado, setSeleccionado] = useState(null);

    const [editando, setEditando] = useState(false);
    const [nombreEdit, setNombreEdit] = useState('');
    const [apellidoEdit, setApellidoEdit] = useState('');
    const [telefonoEdit, setTelefonoEdit] = useState('');

    const cargarUsuarios = useCallback(async (texto = busqueda) => {
        const lista = await listarUsuariosAdmin(texto, esRoot);
        setUsuarios(lista);
        setSeleccionado((prev) => {
            if (lista.length === 0) return null;
            const encontrado = prev && lista.find((u) => u.id_usuario === prev.id_usuario);
            return encontrado || lista[0];
        });
    }, [busqueda, esRoot]);

    useFocusEffect(
        useCallback(() => {
            cargarUsuarios(busqueda).catch((err) => console.error('Error en GestionarUsuario:', err));
        }, [cargarUsuarios, busqueda])
    );

    async function manejarEditar() {
        if (!seleccionado) return;
        if (!editando) {
            setNombreEdit(seleccionado.nombre);
            setApellidoEdit(seleccionado.apellido);
            setTelefonoEdit(seleccionado.telefono || '');
            setEditando(true);
            return;
        }

        if (!nombreEdit.trim() || !apellidoEdit.trim()) {
            Alert.alert('Campos requeridos', 'Nombre y apellido no pueden quedar vacíos.');
            return;
        }

        try {
            await actualizarDatosUsuario({
                idUsuario: seleccionado.id_usuario,
                nombre: nombreEdit,
                apellido: apellidoEdit,
                telefono: telefonoEdit,
                esRoot,
            });
            setEditando(false);
            await cargarUsuarios(busqueda);
            Alert.alert('Usuario actualizado', 'Los datos se guardaron correctamente.');
        } catch (error) {
            Alert.alert('Acción no permitida', String(error?.message || error));
        }
    }

    async function manejarEstado(nuevoEstado) {
        if (!seleccionado) return;
        try {
            await cambiarEstadoUsuario({
                idUsuario: seleccionado.id_usuario,
                estado: nuevoEstado,
                esRoot,
            });
            await cargarUsuarios(busqueda);
            Alert.alert('Estado actualizado', `El usuario ahora está ${nuevoEstado}.`);
        } catch (error) {
            Alert.alert('Acción no permitida', String(error?.message || error));
        }
    }

    async function manejarRol(nuevoRol) {
        if (!seleccionado || !esRoot) return;
        try {
            await cambiarRolUsuario({
                idUsuario: seleccionado.id_usuario,
                idRol: nuevoRol,
                esRoot,
            });
            await cargarUsuarios(busqueda);
            Alert.alert(
                'Rol actualizado',
                nuevoRol === 1 ? 'El usuario ahora es Administrador.' : 'Se removieron permisos de Administrador.'
            );
        } catch (error) {
            Alert.alert('Acción no permitida', String(error?.message || error));
        }
    }

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Gestionar\nUsuario'} />

            <Panel>
                <ScrollView>

                    <Buscador
                        titulo="Buscar por nombre de usuario"
                        value={busqueda}
                        onChangeText={setBusqueda}
                        onBuscar={() => cargarUsuarios(busqueda)}
                    />

                    <Chip texto={`Coincidencias (${usuarios.length})`} style={{ marginBottom: 10 }} />

                    <ScrollView horizontal style={{ marginBottom: 12 }}>
                        {usuarios.map((u) => {
                            const activo = seleccionado?.id_usuario === u.id_usuario;
                            return (
                                <Pressable
                                    key={u.id_usuario}
                                    onPress={() => {
                                        setSeleccionado(u);
                                        setEditando(false);
                                    }}
                                    style={{
                                        width: 105,
                                        backgroundColor: activo ? C.verde : C.oscuro,
                                        borderWidth: 2,
                                        borderColor: activo ? C.negro : 'transparent',
                                        borderRadius: 14,
                                        padding: 10,
                                        alignItems: 'center',
                                        marginRight: 10,
                                    }}
                                >
                                    <Avatar size={36} />

                                    <Text
                                        numberOfLines={2}
                                        style={{
                                            color: C.claro,
                                            fontSize: 11,
                                            fontWeight: 'bold',
                                            textAlign: 'center',
                                            marginTop: 6,
                                        }}
                                    >
                                        {`${u.nombre} ${u.apellido}`}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>

                    {seleccionado ? (
                        <Tarjeta>
                            <View style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                marginBottom: 12
                            }}>
                                <Avatar size={42} />

                                <View style={{ flex: 1, marginLeft: 10 }}>
                                    <Text style={T.bold}>
                                        {`${seleccionado.nombre} ${seleccionado.apellido}`}
                                    </Text>
                                    <Text style={T.normal}>{seleccionado.correo}</Text>
                                    <Text style={[T.normal, { fontWeight: 'bold' }]}>
                                        {`${seleccionado.nombre_rol} • ${seleccionado.estado.toUpperCase()} • ${seleccionado.creditos} cr.`}
                                    </Text>
                                </View>

                                <Boton
                                    texto={editando ? 'Guardar' : 'Editar'}
                                    tipo={editando ? 'aceptar' : 'oscuro'}
                                    onPress={manejarEditar}
                                    style={{
                                        paddingVertical: 4,
                                        paddingHorizontal: 10,
                                        marginLeft: 8
                                    }}
                                />
                            </View>

                            {editando && (
                                <View style={{ marginBottom: 12, gap: 6 }}>
                                    <TextInput
                                        value={nombreEdit}
                                        onChangeText={setNombreEdit}
                                        placeholder="Nombre"
                                        style={{ backgroundColor: C.claro, borderRadius: 12, paddingHorizontal: 10, height: 36 }}
                                    />
                                    <TextInput
                                        value={apellidoEdit}
                                        onChangeText={setApellidoEdit}
                                        placeholder="Apellido"
                                        style={{ backgroundColor: C.claro, borderRadius: 12, paddingHorizontal: 10, height: 36 }}
                                    />
                                    <TextInput
                                        value={telefonoEdit}
                                        onChangeText={setTelefonoEdit}
                                        placeholder="Teléfono"
                                        keyboardType="number-pad"
                                        style={{ backgroundColor: C.claro, borderRadius: 12, paddingHorizontal: 10, height: 36 }}
                                    />
                                </View>
                            )}

                            <Pressable
                                onPress={() =>
                                    router.push({
                                        pathname: '/admin/historial',
                                        params: { idUsuario: seleccionado.id_usuario },
                                    })
                                }
                                style={{
                                    backgroundColor: C.oscuro,
                                    borderRadius: 14,
                                    padding: 16,
                                    alignItems: 'center',
                                    marginBottom: 10
                                }}
                            >
                                <Text style={{ fontSize: 22 }}>📚</Text>

                                <Text style={{
                                    color: C.claro,
                                    fontWeight: 'bold',
                                    marginTop: 4
                                }}>
                                    Ver historial y favoritos
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={() =>
                                    router.push({
                                        pathname: '/admin/dashboard',
                                        params: { idUsuario: seleccionado.id_usuario },
                                    })
                                }
                                style={{
                                    backgroundColor: C.oscuro,
                                    borderRadius: 14,
                                    padding: 16,
                                    alignItems: 'center'
                                }}
                            >
                                <Text style={{ fontSize: 22 }}>📊</Text>

                                <Text style={{
                                    color: C.claro,
                                    fontWeight: 'bold',
                                    marginTop: 4
                                }}>
                                    Ver dashboard general
                                </Text>
                            </Pressable>

                            <Text style={[T.bold, { marginTop: 14, marginBottom: 8 }]}>
                                Acciones de la cuenta
                            </Text>
                            <View style={{ gap: 6 }}>
                                {seleccionado.estado === 'activo' ? (
                                    <Boton
                                        texto="Dar de baja"
                                        tipo="rechazar"
                                        onPress={() => manejarEstado('inactivo')}
                                    />
                                ) : (
                                    <Boton
                                        texto="Reactivar cuenta"
                                        tipo="aceptar"
                                        onPress={() => manejarEstado('activo')}
                                    />
                                )}

                                {/* CAMBIO: Solo el Administrador Root puede ascender o degradar administradores */}
                                {esRoot && (
                                    seleccionado.id_rol === 1 ? (
                                        <Boton
                                            texto="Quitar administrador"
                                            tipo="rechazar"
                                            onPress={() => manejarRol(2)}
                                        />
                                    ) : (
                                        <Boton
                                            texto="Hacer administrador"
                                            tipo="aceptar"
                                            onPress={() => manejarRol(1)}
                                        />
                                    )
                                )}
                            </View>

                        </Tarjeta>
                    ) : (
                        <Text style={[T.bold, { textAlign: 'center', marginTop: 20 }]}>
                            No se encontraron usuarios.
                        </Text>
                    )}

                </ScrollView>
            </Panel>
        </Pantalla>
    );
}