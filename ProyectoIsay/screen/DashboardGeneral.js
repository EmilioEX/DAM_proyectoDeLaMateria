import React, { useState, useCallback } from 'react'; // CAMBIO: Hooks
import { View, Text, ScrollView } from 'react-native';
import { Pantalla, EncabezadoAdmin, Panel, Tarjeta, Avatar, GraficaHoras, GraficaCreditos, Boton, C, T } from '../components';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router'; // CAMBIO: Navegación y params
import { obtenerDashboardAdmin } from '../repositories/adminRepository'; // CAMBIO: Métricas SQLite

function Dato({ titulo, valor }) {
    return (
        <View style={{
            backgroundColor: C.claro,
            borderRadius: 14,
            padding: 8,
            alignItems: 'center',
            marginBottom: 8
        }}>
            <Text style={{
                fontSize: 10,
                fontWeight: 'bold',
                color: C.negro,
                textAlign: 'center'
            }}>
                {titulo}
            </Text>

            <Text style={{ fontSize: 12, fontWeight: 'bold', color: C.negro, marginTop: 2 }}>
                {valor}
            </Text>
        </View>
    );
}

function Titulo({ texto }) {
    return (
        <View style={{
            backgroundColor: C.claro,
            borderRadius: 10,
            paddingVertical: 4,
            marginBottom: 8
        }}>
            <Text style={{
                textAlign: 'center',
                fontSize: 11,
                fontWeight: 'bold',
                color: C.negro
            }}>
                {texto}
            </Text>
        </View>
    );
}

export default function DashboardGeneral() {
    const router = useRouter();
    const { idUsuario } = useLocalSearchParams();

    // CAMBIO: Estado con los indicadores reales calculados en SQLite
    const [metricas, setMetricas] = useState({
        tituloUsuario: 'Resumen Global del Sistema',
        cursosRealizados: 0,
        cursosCreados: 0,
        creditosGanados: 0,
        promedioCalificacion: 0,
    });

    useFocusEffect(
        useCallback(() => {
            let activo = true;
            obtenerDashboardAdmin(idUsuario || null)
                .then((datos) => {
                    if (activo && datos) setMetricas(datos);
                })
                .catch((err) => console.error('Error en DashboardGeneral:', err));
            return () => {
                activo = false;
            };
        }, [idUsuario])
    );

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Dashboard\nGeneral'} />

            <Panel>
                <ScrollView>

                    <Tarjeta>
                        <Text style={T.titulo}>Dashboard General</Text>

                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            marginTop: 8
                        }}>
                            <Avatar size={34} />

                            <View style={{ flex: 1, marginLeft: 10 }}>
                                {/* CAMBIO: Muestra el usuario filtrado o Resumen Global */}
                                <Text style={T.bold}>{metricas.tituloUsuario}</Text>
                                <Text style={T.normal}>Indicadores actualizados desde SQLite</Text>
                            </View>
                        </View>
                    </Tarjeta>

                    <View style={{ flexDirection: 'row' }}>

                        <View style={{ flex: 1.7, marginRight: 8 }}>
                            <Tarjeta>
                                <Titulo texto="Horas invertidas por categoría" />
                                <GraficaHoras />
                            </Tarjeta>

                            <Tarjeta>
                                <Titulo texto="Gráfica de créditos" />
                                <GraficaCreditos />
                            </Tarjeta>
                        </View>

                        <View style={{
                            flex: 1,
                            backgroundColor: C.verdeClaro,
                            borderRadius: 14,
                            padding: 8,
                            alignSelf: 'flex-start'
                        }}>
                            <Dato titulo={'Actividad\nReciente'} valor="En vivo" />
                            <Dato titulo="Cursos Realizados" valor={String(metricas.cursosRealizados)} />
                            <Dato titulo="Cursos Creados" valor={String(metricas.cursosCreados)} />
                            <Dato titulo="Créditos Ganados" valor={String(metricas.creditosGanados)} />
                            <Dato
                                titulo="Promedio de cursos calificados"
                                valor={metricas.promedioCalificacion > 0 ? `${metricas.promedioCalificacion} ★` : '0.0'}
                            />
                        </View>

                    </View>

                    {/* CAMBIO: Navega a la pantalla de filtros de reporte (/admin/filtoReporte) */}
                    <Boton
                        texto="Generar Reporte"
                        onPress={() => router.push('/admin/filtoReporte')}
                        style={{
                            alignSelf: 'center',
                            paddingHorizontal: 40,
                            marginVertical: 10
                        }}
                    />

                </ScrollView>
            </Panel>
        </Pantalla>
    );
}