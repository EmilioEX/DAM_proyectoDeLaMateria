import React, { useState, useCallback } from 'react'; // CAMBIO: Hooks para estado y carga
import { View, Text, ScrollView } from 'react-native';
import { Pantalla, EncabezadoAdmin, Panel, Chip, Tarjeta, Avatar, ImagenPH, C, T } from '../components';
import { useLocalSearchParams, useFocusEffect } from 'expo-router'; // CAMBIO: Lee idUsuario de la ruta
import { obtenerHistorialUsuarioAdmin } from '../repositories/adminRepository'; // CAMBIO: Consulta SQLite

// CAMBIO: MiniServicio ahora recibe los datos reales del curso
function MiniServicio({ item }) {
    return (
        <View style={{
            width: 130,
            backgroundColor: C.oscuro,
            borderRadius: 14,
            padding: 10,
            marginRight: 10
        }}>
            <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <ImagenPH
                    ancho={44}
                    alto={14}
                    style={{
                        marginTop: 0,
                        backgroundColor: C.negro
                    }}
                />

                <Text style={{ color: C.claro, fontSize: 10, fontWeight: 'bold' }}>
                    {`☆ ${item.calificacion > 0 ? item.calificacion : '-'}`}
                </Text>
            </View>

            <Text
                numberOfLines={2}
                style={{
                    color: C.claro,
                    fontSize: 11,
                    fontWeight: 'bold',
                    marginTop: 10
                }}
            >
                {item.nombre_servicio}
            </Text>

            <Text style={{
                color: C.claro,
                fontSize: 10,
                marginTop: 4
            }}>
                {`🕒 ${item.duracion_horas} hrs`}
            </Text>
        </View>
    );
}

// CAMBIO: Sección renderiza la lista real o un mensaje si está vacía
function Seccion({ titulo, items = [] }) {
    return (
        <View style={{ marginBottom: 12 }}>
            <Chip
                texto={`${titulo} (${items.length})`}
                style={{
                    marginBottom: 8,
                    backgroundColor: C.verde
                }}
            />

            {items.length === 0 ? (
                <Text style={[T.normal, { marginLeft: 4, marginBottom: 6 }]}>
                    Sin registros en esta sección.
                </Text>
            ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {items.map((srv, idx) => (
                        <MiniServicio key={`${srv.id_servicio}-${idx}`} item={srv} />
                    ))}
                </ScrollView>
            )}
        </View>
    );
}

export default function HistorialFavoritos() {
    const { idUsuario } = useLocalSearchParams();
    const [datos, setDatos] = useState(null);

    // CAMBIO: Carga el historial completo del usuario seleccionado
    useFocusEffect(
        useCallback(() => {
            let activo = true;
            obtenerHistorialUsuarioAdmin(idUsuario)
                .then((res) => {
                    if (activo) setDatos(res);
                })
                .catch((err) => console.error('Error en HistorialFavoritos:', err));
            return () => {
                activo = false;
            };
        }, [idUsuario])
    );

    const nombreUsuario = datos?.usuario
        ? `${datos.usuario.nombre} ${datos.usuario.apellido}`
        : 'Cargando usuario...';

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Historial y\nFavoritos'} />

            <Panel>
                <ScrollView>

                    <Tarjeta>
                        <Text style={T.titulo}>
                            Historial y Favoritos
                        </Text>

                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            marginTop: 8
                        }}>
                            <Avatar size={38} />

                            <View style={{ flex: 1, marginLeft: 10 }}>
                                <Text style={T.bold}>
                                    {nombreUsuario}
                                </Text>
                                {datos?.usuario && (
                                    <Text style={T.normal}>
                                        {`${datos.usuario.correo} • ${datos.usuario.creditos} créditos`}
                                    </Text>
                                )}
                            </View>
                        </View>
                    </Tarjeta>

                    <Seccion titulo="Servicios Creados" items={datos?.creados || []} />
                    <Seccion titulo="Servicios Realizados" items={datos?.realizados || []} />
                    <Seccion titulo="Favoritos" items={datos?.favoritos || []} />

                </ScrollView>
            </Panel>
        </Pantalla>
    );
}