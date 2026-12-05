import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Pantalla, EncabezadoAdmin, Panel, Buscador, Chip, Tarjeta, FilaEditar, Campo, ImagenPH, Boton, C, T } from '../components';

export default function GestionarCategoria() {

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Gestionar\nCategoría'} />

            <Panel>
                <ScrollView showsVerticalScrollIndicator={false}>

                    <Buscador titulo="Buscar por nombre de la categoría" />

                    <Chip
                        texto="Coincidencias"
                        style={{ marginBottom: 10 }}
                    />

                    {/* Lista horizontal: la primera aparece seleccionada */}
                    <ScrollView horizontal style={{ marginBottom: 12 }}>
                        {[1, 2, 3, 4].map((i) => {
                            const seleccionada = i === 1;

                            return (
                                <View
                                    key={i}
                                    style={{
                                        width: 100,
                                        height: 80,
                                        backgroundColor: seleccionada ? C.verde : C.oscuro,
                                        borderWidth: 2,
                                        borderColor: seleccionada ? C.negro : 'transparent',
                                        borderRadius: 14,
                                        padding: 10,
                                        justifyContent: 'flex-end',
                                        marginRight: 10
                                    }}
                                >
                                    <Text style={{
                                        color: C.claro,
                                        fontSize: 11,
                                        fontWeight: 'bold'
                                    }}>
                                        Nombre de la categoría
                                    </Text>
                                </View>
                            );
                        })}
                    </ScrollView>

                    {/* Categoría seleccionada: detalle y eliminación */}
                    <Tarjeta>
                        <Text style={[T.titulo, { marginBottom: 10 }]}>
                            Categoría seleccionada
                        </Text>

                        <FilaEditar etiqueta="Nombre de la categoría" />
                        <FilaEditar etiqueta="Descripción" />

                        <FilaEditar>
                            <ImagenPH
                                ancho={160}
                                alto={30}
                                style={{ marginTop: 0 }}
                            />
                        </FilaEditar>

                        <Boton
                            texto="Eliminar categoría"
                            tipo="rechazar"
                            style={{
                                alignSelf: 'center',
                                paddingHorizontal: 30,
                                marginTop: 4
                            }}
                        />
                    </Tarjeta>

                    {/* Formulario para crear una categoría nueva */}
                    <Tarjeta>
                        <Text style={[T.titulo, { marginBottom: 10 }]}>
                            Agregar categoría
                        </Text>

                        <Campo etiqueta="Nombre de la categoría" />
                        <Campo etiqueta="Descripción" multilinea />

                        <Text style={[T.bold, { marginBottom: 6 }]}>
                            Imagen de la categoría
                        </Text>
                        <ImagenPH
                            ancho={160}
                            alto={30}
                            style={{ marginTop: 0, marginBottom: 14 }}
                        />

                        <Boton
                            texto="Agregar categoría"
                            tipo="aceptar"
                            style={{
                                alignSelf: 'center',
                                paddingHorizontal: 30
                            }}
                        />
                    </Tarjeta>

                </ScrollView>
            </Panel>
        </Pantalla>
    );
}