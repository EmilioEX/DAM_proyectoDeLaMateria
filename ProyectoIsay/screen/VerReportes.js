import React, { useState, useCallback } from 'react'; // CAMBIO: Hooks
import { View, Text, ScrollView, Alert } from 'react-native'; // CAMBIO: Alert
import { Pantalla, EncabezadoAdmin, Panel, Buscador, Tarjeta, Chip, Boton, C, T } from '../components';
import { useFocusEffect } from 'expo-router'; // CAMBIO: Recarga al enfocar
import { listarReportesAdmin, eliminarReporteAdmin } from '../repositories/adminRepository'; // CAMBIO: SQLite

export default function VerReportes() {
    const [busqueda, setBusqueda] = useState('');
    const [reportes, setReportes] = useState([]);

    const cargarReportes = useCallback(async (texto = busqueda) => {
        const lista = await listarReportesAdmin(texto);
        setReportes(lista);
    }, [busqueda]);

    useFocusEffect(
        useCallback(() => {
            cargarReportes(busqueda).catch((err) => console.error('Error en VerReportes:', err));
        }, [cargarReportes, busqueda])
    );

    // CAMBIO: Confirma y elimina el reporte de la tabla reporte
    function confirmarEliminar(idReporte) {
        Alert.alert(
            'Eliminar reporte',
            '¿Deseas eliminar este reporte definitivamente?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        await eliminarReporteAdmin(idReporte);
                        await cargarReportes(busqueda);
                    },
                },
            ]
        );
    }

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Ver\nReportes'} />

            <Panel>
                <ScrollView>

                    <Buscador
                        titulo="Buscar por nombre del reporte"
                        value={busqueda}
                        onChangeText={setBusqueda}
                        onBuscar={() => cargarReportes(busqueda)}
                    />

                    {reportes.length === 0 ? (
                        <Text style={[T.bold, { textAlign: 'center', marginTop: 20 }]}>
                            No hay reportes registrados.
                        </Text>
                    ) : (
                        reportes.map((rep) => (
                            <Tarjeta key={rep.id_reporte}>

                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    backgroundColor: C.claro,
                                    borderRadius: 12,
                                    padding: 8
                                }}>
                                    <Text style={{ fontSize: 24 }}>
                                        📄
                                    </Text>

                                    <View style={{ flex: 1, marginLeft: 8 }}>
                                        <Text style={T.bold}>
                                            {rep.motivo}
                                        </Text>

                                        <Text style={T.normal}>
                                            {`Hecho por: ${rep.autor}`}
                                        </Text>

                                        {rep.nombre_servicio ? (
                                            <Text style={[T.normal, { fontStyle: 'italic' }]}>
                                                {`Curso: ${rep.nombre_servicio}`}
                                            </Text>
                                        ) : null}
                                    </View>
                                </View>

                                <Chip
                                    texto="Descripción"
                                    style={{
                                        marginTop: 8,
                                        backgroundColor: C.verde
                                    }}
                                />

                                <View style={{
                                    backgroundColor: C.claro,
                                    borderRadius: 12,
                                    minHeight: 70,
                                    padding: 10,
                                    marginTop: 4
                                }}>
                                    <Text style={T.normal}>
                                        {rep.descripcion}
                                    </Text>
                                </View>

                                <Boton
                                    texto="Eliminar"
                                    tipo="rechazar"
                                    onPress={() => confirmarEliminar(rep.id_reporte)}
                                    style={{
                                        alignSelf: 'flex-end',
                                        marginTop: 8,
                                        paddingHorizontal: 24
                                    }}
                                />

                            </Tarjeta>
                        ))
                    )}

                </ScrollView>
            </Panel>
        </Pantalla>
    );
}