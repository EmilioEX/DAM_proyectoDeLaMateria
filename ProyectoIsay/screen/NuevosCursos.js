import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { Pantalla, EncabezadoAdmin, Panel, Buscador, Tarjeta, ImagenPH, Boton, C, T } from '../components';
import { useFocusEffect } from 'expo-router';
import { listarServiciosAdmin, cambiarEstadoServicio } from '../repositories/adminRepository';

export default function NuevosCursos() {
    const [busqueda, setBusqueda] = useState('');
    const [cursos, setCursos] = useState([]);

    const cargarCursos = useCallback(async (texto = busqueda) => {
        const lista = await listarServiciosAdmin(texto);
        setCursos(lista);
    }, [busqueda]);

    useFocusEffect(
        useCallback(() => {
            cargarCursos(busqueda).catch((err) => console.error('Error en NuevosCursos:', err));
        }, [cargarCursos, busqueda])
    );

    async function manejarEstado(idServicio, estado) {
        await cambiarEstadoServicio({ idServicio, estado });
        await cargarCursos(busqueda);
        Alert.alert(
            estado === 'activo' ? 'Curso dado de alta' : 'Curso dado de baja',
            `El estado del curso ahora es ${estado}.`
        );
    }

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Nuevos\nCursos'} />

            <Panel>
                <ScrollView>

                    <Buscador
                        titulo="Buscar por nombre de servicio"
                        value={busqueda}
                        onChangeText={setBusqueda}
                        onBuscar={() => cargarCursos(busqueda)}
                    />

                    {cursos.length === 0 ? (
                        <Text style={[T.bold, { textAlign: 'center', marginTop: 20 }]}>
                            No hay cursos para revisar.
                        </Text>
                    ) : (
                        cursos.map((srv) => (
                            <Tarjeta key={srv.id_servicio}>

                                <Text style={[T.titulo, { marginBottom: 10 }]}>
                                    {`Banner • Estado: ${srv.estado.toUpperCase()}`}
                                </Text>

                                {/* CAMBIO: Fila de solo lectura para el nombre del curso (sin botón Editar) */}
                                <View style={{
                                    backgroundColor: C.claro,
                                    borderRadius: 14,
                                    paddingVertical: 8,
                                    paddingHorizontal: 12,
                                    marginBottom: 8,
                                    alignItems: 'center',
                                }}>
                                    <Text style={[T.normal, { fontWeight: 'bold' }]}>
                                        {srv.nombre_servicio}
                                    </Text>
                                </View>

                                {/* CAMBIO: Fila de solo lectura para duración y creador (sin botón Editar) */}
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    marginBottom: 8,
                                }}>
                                    <View style={{
                                        flex: 1,
                                        backgroundColor: C.claro,
                                        borderRadius: 14,
                                        paddingVertical: 6,
                                        paddingHorizontal: 10,
                                    }}>
                                        <Text style={[T.normal, { fontSize: 11 }]}>
                                            {`Intercambio: ${srv.duracion_horas} hrs • ${srv.creador}`}
                                        </Text>
                                    </View>

                                    <Text style={{ marginLeft: 6 }}>🕒</Text>
                                </View>

                                {/* CAMBIO: Fila de solo lectura para la categoría (sin botón Editar) */}
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 8,
                                    marginBottom: 8,
                                }}>
                                    <ImagenPH ancho={90} alto={26} style={{ marginTop: 0 }} />
                                    <Text style={T.normal}>{srv.nombre_categoria}</Text>
                                </View>

                                <View style={{
                                    flexDirection: 'row',
                                    marginTop: 4
                                }}>
                                    <Boton
                                        texto="Dar de alta"
                                        tipo="aceptar"
                                        onPress={() => manejarEstado(srv.id_servicio, 'activo')}
                                        style={{
                                            flex: 1,
                                            marginRight: 8
                                        }}
                                    />

                                    <Boton
                                        texto="Dar de baja"
                                        tipo="rechazar"
                                        onPress={() => manejarEstado(srv.id_servicio, 'inactivo')}
                                        style={{ flex: 1 }}
                                    />
                                </View>

                            </Tarjeta>
                        ))
                    )}

                </ScrollView>
            </Panel>
        </Pantalla>
    );
}