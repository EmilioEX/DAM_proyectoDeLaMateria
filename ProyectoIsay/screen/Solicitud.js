import React, { useState, useCallback } from 'react'; // CAMBIO: Hooks para inputs y categorías
import { ScrollView, View, Text, Pressable, Alert } from 'react-native'; // CAMBIO: Alert y selector rápido
import { useRouter, useFocusEffect } from 'expo-router'; // CAMBIO: Navegación y carga de categorías
import { Pantalla, EncabezadoUsuario, Panel, Campo, Boton, C, T } from '../components';
import { useSesion } from '../app/_layout'; // CAMBIO: Obtiene el usuario con sesión activa
import { crearServicio, listarCategoriasActivas } from '../repositories/servicioRepository'; // CAMBIO: Guarda en SQLite

export default function Solicitud() {
    const router = useRouter();
    const { usuario } = useSesion();

    // CAMBIO: Estados para los 4 campos del formulario
    const [nombre, setNombre] = useState('');
    const [categoria, setCategoria] = useState('');
    const [habilidades, setHabilidades] = useState('');
    const [duracion, setDuracion] = useState('');
    const [categoriasDisponibles, setCategoriasDisponibles] = useState([]);
    const [guardando, setGuardando] = useState(false);

    // CAMBIO: Carga las categorías activas para mostrarlas como sugerencia rápida
    useFocusEffect(
        useCallback(() => {
            let activo = true;
            listarCategoriasActivas()
                .then((lista) => {
                    if (activo) setCategoriasDisponibles(lista);
                })
                .catch((err) => console.error('Error al cargar categorías:', err));
            return () => {
                activo = false;
            };
        }, [])
    );

    // CAMBIO: Valida y guarda el nuevo curso/servicio en SQLite
    async function manejarPublicar() {
        if (!usuario?.id_usuario) {
            Alert.alert('Sesión requerida', 'Inicia sesión para poder publicar un curso.');
            return;
        }

        if (!nombre.trim() || !categoria.trim() || !duracion.trim()) {
            Alert.alert('Campos incompletos', 'Completa nombre, categoría y duración en horas.');
            return;
        }

        const horasNum = parseFloat(duracion.replace(',', '.'));
        if (isNaN(horasNum) || horasNum <= 0) {
            Alert.alert('Duración inválida', 'Ingresa un número de horas mayor a 0 (ej. 1.5).');
            return;
        }

        try {
            setGuardando(true);
            await crearServicio({
                idUsuario: usuario.id_usuario,
                nombreServicio: nombre,
                nombreCategoria: categoria,
                habilidades,
                duracionHoras: horasNum,
            });

            Alert.alert('Curso publicado', 'Tu curso ya está disponible en la plataforma.', [
                {
                    text: 'Ver en Inicio',
                    onPress: () => {
                        setNombre('');
                        setCategoria('');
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
                <ScrollView>

                    {/* CAMBIO: Inputs controlados conectados al estado */}
                    <Campo
                        etiqueta="Nombre"
                        value={nombre}
                        onChangeText={setNombre}
                        placeholder="Ej. Taller de React Native"
                    />

                    <Campo
                        etiqueta="Categoría"
                        value={categoria}
                        onChangeText={setCategoria}
                        placeholder="Ej. Tecnología o Música"
                    />

                    {/* CAMBIO: Chips rápidos para seleccionar una categoría existente con un toque */}
                    {categoriasDisponibles.length > 0 && (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10, gap: 6 }}>
                            {categoriasDisponibles.map((cat) => (
                                <Pressable
                                    key={cat.id_categoria}
                                    onPress={() => setCategoria(cat.nombre_categoria)}
                                    style={{
                                        backgroundColor:
                                            categoria.toLowerCase() === cat.nombre_categoria.toLowerCase()
                                                ? C.oscuro
                                                : C.verdeClaro,
                                        paddingHorizontal: 10,
                                        paddingVertical: 5,
                                        borderRadius: 12,
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: 12,
                                            fontWeight: 'bold',
                                            color:
                                                categoria.toLowerCase() === cat.nombre_categoria.toLowerCase()
                                                    ? C.claro
                                                    : C.negro,
                                        }}
                                    >
                                        {cat.nombre_categoria}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    )}

                    <Campo
                        etiqueta="Habilidades"
                        multilinea
                        value={habilidades}
                        onChangeText={setHabilidades}
                        placeholder="Describe qué aprenderán en este curso"
                    />

                    <Campo
                        etiqueta="Duración"
                        value={duracion}
                        onChangeText={setDuracion}
                        keyboardType="numeric"
                        placeholder="Horas (ej. 2)"
                    />

                    <Boton
                        // CAMBIO: Texto y evento conectados a manejarPublicar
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