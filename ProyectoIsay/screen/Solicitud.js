import React, { useState, useCallback } from 'react';
import { ScrollView, View, Text, Pressable, Alert, StyleSheet } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Pantalla, EncabezadoUsuario, Panel, Campo, Boton, C, T } from '../components';
import { useSesion } from '../app/_layout';
import { crearServicio, listarCategoriasActivas } from '../repositories/servicioRepository';

export default function Solicitud() {
    const router = useRouter();
    const { usuario } = useSesion();

    const [nombre, setNombre] = useState('');
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null);
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [habilidades, setHabilidades] = useState('');
    const [duracion, setDuracion] = useState('');
    const [categoriasDisponibles, setCategoriasDisponibles] = useState([]);
    const [guardando, setGuardando] = useState(false);

    useFocusEffect(
        useCallback(() => {
            let activo = true;
            listarCategoriasActivas()
                .then((lista) => {
                    if (!activo) return;
                    setCategoriasDisponibles(lista);
                    setCategoriaSeleccionada((prev) =>
                        prev && lista.some((c) => c.id_categoria === prev.id_categoria)
                            ? prev
                            : null
                    );
                })
                .catch((err) => console.error('Error al cargar categorías:', err));
            return () => {
                activo = false;
            };
        }, [])
    );

    // CAMBIO: Bloquea puntos, comas y cualquier carácter que no sea dígito entero
    function manejarCambioDuracion(texto) {
        const soloEnteros = texto.replace(/[^0-9]/g, '');
        setDuracion(soloEnteros);
    }

    async function manejarPublicar() {
        if (!usuario?.id_usuario) {
            Alert.alert('Sesión requerida', 'Inicia sesión para poder publicar un curso.');
            return;
        }

        if (!nombre.trim() || !categoriaSeleccionada || !duracion.trim()) {
            Alert.alert('Campos incompletos', 'Completa nombre, selecciona una categoría y la duración en horas.');
            return;
        }

        const categoriaValida = categoriasDisponibles.find(
            (c) => c.id_categoria === categoriaSeleccionada.id_categoria
        );
        if (!categoriaValida) {
            Alert.alert('Categoría no válida', 'Debes seleccionar una de las categorías disponibles.');
            return;
        }

        // CAMBIO: Valida estrictamente que la duración sea un número entero >= 1
        const duracionLimpia = duracion.trim();
        if (!/^\d+$/.test(duracionLimpia)) {
            Alert.alert('Duración inválida', 'Solo se permiten horas enteras (sin puntos ni decimales).');
            return;
        }

        const horasNum = parseInt(duracionLimpia, 10);
        if (!Number.isInteger(horasNum) || horasNum < 1) {
            Alert.alert('Duración inválida', 'Ingresa un número entero de horas mayor o igual a 1 (ej. 2).');
            return;
        }

        try {
            setGuardando(true);
            await crearServicio({
                idUsuario: usuario.id_usuario,
                nombreServicio: nombre,
                nombreCategoria: categoriaValida.nombre_categoria,
                habilidades,
                duracionHoras: horasNum,
            });

            Alert.alert('Curso publicado', 'Tu curso ya está disponible en la plataforma.', [
                {
                    text: 'Ver en Inicio',
                    onPress: () => {
                        setNombre('');
                        setCategoriaSeleccionada(null);
                        setMenuAbierto(false);
                        setHabilidades('');
                        setDuracion('');
                        router.push('/(Tabs)/inicio');
                    },
                },
            ]);
        } catch (error) {
            Alert.alert('Error al publicar', String(error?.message || error));
        } finally {
            setGuardando(false);
        }
    }

    return (
        <Pantalla barra>
            <EncabezadoUsuario titulo="IMPARTIR CURSO" />

            <Panel>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <Campo
                        etiqueta="Nombre"
                        value={nombre}
                        onChangeText={setNombre}
                        placeholder="Ej. Taller de React Native"
                    />

                    <View style={styles.campoGrupo}>
                        <Text style={styles.etiqueta}>Categoría</Text>

                        <Pressable
                            onPress={() => setMenuAbierto((prev) => !prev)}
                            style={styles.selectorBtn}
                        >
                            <Text
                                style={[
                                    styles.selectorTexto,
                                    !categoriaSeleccionada && styles.selectorPlaceholder,
                                ]}
                            >
                                {categoriaSeleccionada
                                    ? categoriaSeleccionada.nombre_categoria
                                    : 'Selecciona una categoría'}
                            </Text>
                            <Ionicons
                                name={menuAbierto ? 'chevron-up' : 'chevron-down'}
                                size={20}
                                color="#2f3e46"
                            />
                        </Pressable>

                        {menuAbierto && (
                            <View style={styles.listaDesplegable}>
                                {categoriasDisponibles.length === 0 ? (
                                    <Text style={styles.sinCategorias}>
                                        No hay categorías disponibles.
                                    </Text>
                                ) : (
                                    categoriasDisponibles.map((cat, index) => {
                                        const seleccionada =
                                            categoriaSeleccionada?.id_categoria === cat.id_categoria;
                                        const esUltima = index === categoriasDisponibles.length - 1;

                                        return (
                                            <Pressable
                                                key={cat.id_categoria}
                                                onPress={() => {
                                                    setCategoriaSeleccionada(cat);
                                                    setMenuAbierto(false);
                                                }}
                                                style={[
                                                    styles.opcionItem,
                                                    seleccionada && styles.opcionSeleccionada,
                                                    !esUltima && styles.opcionSeparador,
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.opcionTexto,
                                                        seleccionada && styles.opcionTextoSeleccionada,
                                                    ]}
                                                >
                                                    {cat.nombre_categoria}
                                                </Text>
                                                {seleccionada && (
                                                    <Ionicons
                                                        name="checkmark"
                                                        size={18}
                                                        color="#ffffff"
                                                    />
                                                )}
                                            </Pressable>
                                        );
                                    })
                                )}
                            </View>
                        )}
                    </View>

                    <Campo
                        etiqueta="Habilidades"
                        multilinea
                        value={habilidades}
                        onChangeText={setHabilidades}
                        placeholder="Describe qué aprenderán en este curso"
                    />

                    {/* CAMBIO: Teclado numérico entero sin punto decimal */}
                    <Campo
                        etiqueta="Duración"
                        value={duracion}
                        onChangeText={manejarCambioDuracion}
                        keyboardType="number-pad"
                        placeholder="Horas enteras (ej. 2)"
                    />

                    <Boton
                        texto={guardando ? 'PUBLICANDO...' : 'PUBLICAR CURSO'}
                        onPress={manejarPublicar}
                        style={{
                            marginTop: 6,
                            alignSelf: 'center',
                            paddingHorizontal: 40,
                            opacity: guardando ? 0.6 : 1,
                        }}
                    />
                </ScrollView>
            </Panel>
        </Pantalla>
    );
}

const styles = StyleSheet.create({
    campoGrupo: {
        marginBottom: 12,
    },
    etiqueta: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2f3e46',
        marginBottom: 6,
        marginLeft: 4,
    },
    selectorBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#dde2d9',
        borderWidth: 1.5,
        borderColor: '#2f3e46',
        borderRadius: 25,
        paddingHorizontal: 16,
        minHeight: 46,
    },
    selectorTexto: {
        fontSize: 15,
        color: '#2f3e46',
        fontWeight: '500',
    },
    selectorPlaceholder: {
        color: '#52796f',
        fontWeight: '400',
    },
    listaDesplegable: {
        marginTop: 6,
        backgroundColor: '#e9ede6',
        borderWidth: 1.5,
        borderColor: '#2f3e46',
        borderRadius: 16,
        overflow: 'hidden',
    },
    opcionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 11,
        paddingHorizontal: 16,
    },
    opcionSeparador: {
        borderBottomWidth: 1,
        borderBottomColor: '#cad2c5',
    },
    opcionSeleccionada: {
        backgroundColor: '#52796f',
    },
    opcionTexto: {
        fontSize: 15,
        color: '#2f3e46',
        fontWeight: '500',
    },
    opcionTextoSeleccionada: {
        color: '#ffffff',
        fontWeight: '700',
    },
    sinCategorias: {
        padding: 14,
        textAlign: 'center',
        color: '#52796f',
        fontSize: 14,
    },
});