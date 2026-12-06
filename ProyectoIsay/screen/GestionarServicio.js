import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert } from 'react-native';
import { Pantalla, EncabezadoAdmin, Panel, Buscador, Chip, Tarjeta, FilaEditar, ImagenPH, Estrellas, Boton, C, T } from '../components';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { listarServiciosAdmin, actualizarServicioAdmin } from '../repositories/adminRepository';

export default function GestionarServicio() {
    const { q } = useLocalSearchParams();

    const [busqueda, setBusqueda] = useState(q ? String(q) : '');
    const [servicios, setServicios] = useState([]);
    const [seleccionado, setSeleccionado] = useState(null);

    const [editandoNombre, setEditandoNombre] = useState(false);
    const [nombreEdit, setNombreEdit] = useState('');
    const [editandoHoras, setEditandoHoras] = useState(false);
    const [horasEdit, setHorasEdit] = useState('');

    const cargarServicios = useCallback(async (texto = busqueda) => {
        const lista = await listarServiciosAdmin(texto);
        setServicios(lista);
        setSeleccionado((prev) => {
            if (lista.length === 0) return null;
            const encontrado = prev && lista.find((s) => s.id_servicio === prev.id_servicio);
            return encontrado || lista[0];
        });
    }, [busqueda]);

    useFocusEffect(
        useCallback(() => {
            cargarServicios(busqueda).catch((err) => console.error('Error en GestionarServicio:', err));
        }, [cargarServicios, busqueda])
    );

    async function guardarCambios({ nuevoNombre, nuevasHoras, nuevoEstado } = {}) {
        if (!seleccionado) return;
        const nombreFinal = nuevoNombre !== undefined ? nuevoNombre : seleccionado.nombre_servicio;
        const estadoFinal = nuevoEstado !== undefined ? nuevoEstado : seleccionado.estado;

        if (!nombreFinal.trim()) {
            Alert.alert('Datos inválidos', 'El nombre del servicio no puede quedar vacío.');
            return;
        }

        // CAMBIO: Validación estricta de horas enteras entre 1 y 48
        if (nuevasHoras !== undefined) {
            const horasTexto = String(nuevasHoras).trim();
            const horasParsed = parseInt(horasTexto, 10);
            if (!/^\d+$/.test(horasTexto) || horasParsed < 1 || horasParsed > 48) {
                Alert.alert('Duración inválida', 'Solo se permiten horas enteras entre 1 y 48.');
                return;
            }
        }

        // CAMBIO: Asegura que el valor guardado siempre esté dentro de 1 a 48 horas enteras
        const horasFinal = nuevasHoras !== undefined
            ? parseInt(String(nuevasHoras).trim(), 10)
            : Math.min(48, Math.max(1, Math.round(Number(seleccionado.duracion_horas) || 1)));

        try {
            await actualizarServicioAdmin({
                idServicio: seleccionado.id_servicio,
                nombreServicio: nombreFinal,
                duracionHoras: horasFinal,
                estado: estadoFinal,
            });
            setEditandoNombre(false);
            setEditandoHoras(false);
            await cargarServicios(busqueda);
            Alert.alert('Servicio actualizado', 'Los cambios se guardaron en SQLite.');
        } catch (error) {
            Alert.alert('Error al guardar', String(error?.message || error));
        }
    }

    const nombreCreadorLimpio = (seleccionado?.creador || '').replace(/\s*Sin apellido/gi, '').trim();

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Gestionar\nServicio'} />

            <Panel>
                <ScrollView>

                    <Buscador
                        titulo="Buscar por nombre de servicio"
                        value={busqueda}
                        onChangeText={setBusqueda}
                        onBuscar={() => cargarServicios(busqueda)}
                    />

                    <Chip
                        texto={`Coincidencias (${servicios.length})`}
                        style={{ marginBottom: 10 }}
                    />

                    <ScrollView horizontal style={{ marginBottom: 12 }}>
                        {servicios.map((srv) => {
                            const activo = seleccionado?.id_servicio === srv.id_servicio;
                            return (
                                <Pressable
                                    key={srv.id_servicio}
                                    onPress={() => {
                                        setSeleccionado(srv);
                                        setEditandoNombre(false);
                                        setEditandoHoras(false);
                                    }}
                                    style={{
                                        width: 115,
                                        height: 85,
                                        backgroundColor: activo ? C.verde : C.oscuro,
                                        borderWidth: 2,
                                        borderColor: activo ? C.negro : 'transparent',
                                        borderRadius: 14,
                                        padding: 10,
                                        justifyContent: 'flex-end',
                                        marginRight: 10
                                    }}
                                >
                                    <Text
                                        numberOfLines={2}
                                        style={{
                                            color: C.claro,
                                            fontSize: 11,
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        {srv.nombre_servicio}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </ScrollView>

                    {seleccionado ? (
                        <Tarjeta>
                            <Text style={[T.titulo, { marginBottom: 10 }]}>
                                {`Banner del servicio (${seleccionado.estado.toUpperCase()})`}
                            </Text>

                            <FilaEditar
                                etiqueta={seleccionado.nombre_servicio}
                                onPressEditar={() => {
                                    if (editandoNombre) {
                                        guardarCambios({ nuevoNombre: nombreEdit });
                                    } else {
                                        setNombreEdit(seleccionado.nombre_servicio);
                                        setEditandoNombre(true);
                                    }
                                }}
                            >
                                {editandoNombre ? (
                                    <TextInput
                                        value={nombreEdit}
                                        onChangeText={setNombreEdit}
                                        style={{ backgroundColor: C.claro, borderRadius: 12, paddingHorizontal: 10, height: 34 }}
                                    />
                                ) : null}
                            </FilaEditar>

                            <FilaEditar
                                onPressEditar={() => {
                                    if (editandoHoras) {
                                        guardarCambios({ nuevasHoras: horasEdit });
                                    } else {
                                        const horasBase = Math.min(48, Math.max(1, Math.round(Number(seleccionado.duracion_horas) || 1)));
                                        setHorasEdit(String(horasBase));
                                        setEditandoHoras(true);
                                    }
                                }}
                            >
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center'
                                }}>
                                    <View style={{
                                        flex: 1,
                                        backgroundColor: C.claro,
                                        borderRadius: 14,
                                        paddingVertical: 6,
                                        paddingHorizontal: 10
                                    }}>
                                        {editandoHoras ? (
                                            <TextInput
                                                value={horasEdit}
                                                // CAMBIO: Solo enteros y máximo 2 dígitos (1 a 48)
                                                onChangeText={(texto) => setHorasEdit(texto.replace(/[^0-9]/g, '').slice(0, 2))}
                                                keyboardType="number-pad"
                                                maxLength={2}
                                                style={{ height: 24, padding: 0, color: C.negro }}
                                            />
                                        ) : (
                                            <Text style={T.normal}>
                                                {`Intercambio: ${seleccionado.duracion_horas} hrs`}
                                            </Text>
                                        )}
                                    </View>

                                    <Text style={{ marginHorizontal: 4 }}>🕒</Text>
                                </View>
                            </FilaEditar>

                            <FilaEditar
                                onPressEditar={() =>
                                    guardarCambios({
                                        nuevoEstado: seleccionado.estado === 'activo' ? 'inactivo' : 'activo',
                                    })
                                }
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                    <ImagenPH ancho={90} alto={28} style={{ marginTop: 0 }} />
                                    <Text style={T.normal}>{`${seleccionado.nombre_categoria} • ${nombreCreadorLimpio}`}</Text>
                                </View>
                            </FilaEditar>

                            {/* Calificación en modo solo lectura */}
                            <View style={{
                                backgroundColor: C.claro,
                                borderRadius: 14,
                                paddingVertical: 8,
                                paddingHorizontal: 12,
                                marginBottom: 8,
                                alignItems: 'center',
                            }}>
                                <Text style={T.normal}>
                                    {seleccionado.calificacion_promedio > 0
                                        ? `Calificación: ${seleccionado.calificacion_promedio} / 5`
                                        : 'Sin calificaciones'}
                                </Text>
                            </View>

                            <View style={{ alignItems: 'center', marginBottom: 8 }}>
                                <Estrellas />
                            </View>

                            <Boton
                                texto={seleccionado.estado === 'activo' ? 'Desactivar servicio' : 'Activar servicio'}
                                tipo={seleccionado.estado === 'activo' ? 'rechazar' : 'aceptar'}
                                onPress={() =>
                                    guardarCambios({
                                        nuevoEstado: seleccionado.estado === 'activo' ? 'inactivo' : 'activo',
                                    })
                                }
                            />
                        </Tarjeta>
                    ) : (
                        <Text style={[T.bold, { textAlign: 'center', marginTop: 20 }]}>
                            No hay servicios registrados.
                        </Text>
                    )}

                </ScrollView>
            </Panel>
        </Pantalla>
    );
}