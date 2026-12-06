import { SafeAreaView, View, Text, StyleSheet, ScrollView, Image, Pressable, Alert } from "react-native";
import { useState, useCallback } from "react";
import { useLocalSearchParams, useFocusEffect, useRouter } from "expo-router";
import BarraSuperior from "../components/BarraSuperior";
import TituloSeccion from "../components/TituloSeccion";
import BarraInferior from "../components/BarraInferior";
import CajaBase from "../components/CajaBase";
import CajaDesc from "../components/CajaDesc";
import Reporte from "../components/Reportar";
import { useSesion } from "../app/_layout";
import {
    obtenerDetalleServicio,
    crearResena,
    crearReporte,
} from "../repositories/intercambioRepository";

export default function VerCurso() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { usuario } = useSesion();

    const [servicio, setServicio] = useState(null);
    const [habilidades, setHabilidades] = useState([]);
    const [resenas, setResenas] = useState([]);
    const [puntuacion, setPuntuacion] = useState(5);
    const [textoResena, setTextoResena] = useState('');
    const [textoReporte, setTextoReporte] = useState('');

    const cargarDetalle = useCallback(async () => {
        const idCurso = id || 1;
        const data = await obtenerDetalleServicio(idCurso);
        if (!data) return;
        setServicio(data.servicio);
        setHabilidades(data.habilidades);
        setResenas(data.resenas);
    }, [id]);

    useFocusEffect(
        useCallback(() => {
            cargarDetalle().catch((err) => console.error("Error en VerCurso:", err));
        }, [cargarDetalle])
    );

    async function manejarEnviarResena() {
        if (!usuario?.id_usuario) {
            Alert.alert("Sesión requerida", "Inicia sesión para escribir una reseña.");
            return;
        }
        if (!textoResena.trim()) {
            Alert.alert("Campo vacío", "Escribe un comentario para tu reseña.");
            return;
        }

        try {
            await crearResena({
                idUsuario: usuario.id_usuario,
                idServicio: servicio?.id_servicio,
                puntuacion,
                comentario: textoResena,
            });
            setTextoResena('');
            await cargarDetalle();
            Alert.alert("Reseña publicada", "Gracias por calificar este curso.");
        } catch (error) {
            const msg = String(error?.message || error);
            if (msg.includes("SIN_INTERCAMBIO")) {
                Alert.alert("Sin intercambio", "Solo puedes calificar cursos en los que hayas participado.");
            } else if (msg.includes("UNIQUE")) {
                Alert.alert("Ya calificado", "Ya registraste una calificación para este intercambio.");
            } else {
                Alert.alert("Error", msg);
            }
        }
    }

    async function manejarEnviarReporte() {
        if (!usuario?.id_usuario) {
            Alert.alert("Sesión requerida", "Inicia sesión para reportar.");
            return;
        }
        if (!textoReporte.trim()) {
            Alert.alert("Campo vacío", "Escribe la descripción del problema.");
            return;
        }

        try {
            await crearReporte({
                idUsuario: usuario.id_usuario,
                idServicio: servicio?.id_servicio || null,
                motivo: `Problema en contenido: ${servicio?.nombre_servicio || 'Curso'}`,
                descripcion: textoReporte,
            });
            setTextoReporte('');
            Alert.alert("Reporte enviado", "El administrador revisará tu reporte.");
        } catch (error) {
            Alert.alert("Error", String(error?.message || error));
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.superior}>
                <BarraSuperior />
                <TituloSeccion
                    titulo={'CURSO'}
                    mostrarAtras={true}
                />
            </View>
            <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
                <View style={styles.contenido}>
                    <CajaBase
                        nombre={servicio?.nombre_servicio || 'Cargando...'}
                        hrs={servicio ? `${servicio.duracion_horas} hrs` : 'Hrs'}
                        calificacion={
                            servicio?.calificacion_promedio > 0
                                ? `${servicio.calificacion_promedio} ★`
                                : 'Sin calif.'
                        }
                        creador={servicio?.creador || 'Creador'}
                        // CAMBIO: Muestra el nombre de la categoría al lado derecho de la etiqueta
                        categoria={servicio?.nombre_categoria}
                        mostrarInformacion={true}
                        mostrarEtiqueta={true}
                        ancho="100%"
                        ladoEtiqueta="flex-end"
                        onPressEtiqueta={
                            servicio?.id_categoria
                                ? () =>
                                      router.push({
                                          pathname: "/explorar/[categoria]",
                                          params: {
                                              categoria: servicio.id_categoria,
                                              nombreCategoria: servicio.nombre_categoria,
                                          },
                                      })
                                : undefined
                        }
                    />
                    <CajaDesc
                        nombre={servicio?.descripcion || 'Sin descripción.'}
                    />
                </View>

                <Text style={styles.contTexto}>Contenido</Text>
                <View style={styles.cont}>
                    {habilidades.length === 0 ? (
                        <CajaDesc
                            nombre={servicio?.descripcion || 'Contenido general del curso'}
                            colorFondo={"#52796f"}
                        />
                    ) : (
                        habilidades.map((item) => (
                            <CajaDesc
                                key={item.id_habilidad}
                                nombre={`${item.nombre_habilidad}: ${item.descripcion}`}
                                colorFondo={"#52796f"}
                            />
                        ))
                    )}
                </View>

                <View style={styles.reseñas}>
                    <Text style={styles.texto}>RESEÑAS</Text>
                    <View style={styles.linea}>
                        <Image
                            source={require('../assets/img/estrella.png')}
                            style={styles.img}
                        />
                        <Text style={styles.sub}>
                            {servicio?.calificacion_promedio > 0
                                ? `Promedio: ${servicio.calificacion_promedio} / 5`
                                : 'Sin calificaciones'}
                        </Text>
                    </View>
                    {resenas.length === 0 ? (
                        <CajaDesc
                            nombre={'Aún no hay reseñas registradas.'}
                            colorFondo={"#52796f"}
                        />
                    ) : (
                        resenas.map((item) => (
                            <CajaDesc
                                key={item.id_calificacion}
                                nombre={`${item.autor} (${item.puntuacion} ★): ${item.comentario || 'Sin comentario'}`}
                                mostrarEstrellas={true}
                                colorFondo={"#52796f"}
                            />
                        ))
                    )}
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 6 }}>
                    {[1, 2, 3, 4, 5].map((num) => (
                        <Pressable
                            key={num}
                            onPress={() => setPuntuacion(num)}
                            style={{
                                backgroundColor: puntuacion === num ? '#354f52' : '#84a98c',
                                paddingHorizontal: 12,
                                paddingVertical: 6,
                                borderRadius: 12,
                            }}
                        >
                            <Text style={{ color: '#fff', fontWeight: 'bold' }}>{num} ★</Text>
                        </Pressable>
                    ))}
                </View>

                <Reporte
                    titulo={'Escribir Reseña'}
                    boton={'Enviar Reseña'}
                    valor={textoResena}
                    onChangeText={setTextoResena}
                    placeholder={'Comparte tu experiencia en este curso...'}
                    onPress={manejarEnviarResena}
                />

                <Reporte
                    titulo={'Reportar Problema'}
                    boton={'Enviar'}
                    valor={textoReporte}
                    onChangeText={setTextoReporte}
                    placeholder={'Describe el problema encontrado...'}
                    onPress={manejarEnviarReporte}
                />
            </ScrollView>
            {/*<BarraInferior />*/}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#cad2c5',
        alignItems: 'center',
        paddingTop: 50,
    },
    scroll: {
        marginTop: 10,
        marginBottom: 5,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#fff',
        width: '90%',
        borderWidth: 1,
        borderColor: '#354f52'
    },
    superior: {
        width: '100%',
        alignItems: 'center',
    },
    contenido: {
        padding: 15,
        borderRadius: 20,
        borderColor: '#2f3e46',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: '#84a98c',
        margin: 10,
        borderWidth: 1,
    },
    texto: {
        textAlign: 'center',
        fontWeight: 'bold',
        marginTop: 10,
        fontSize: 22,
        color: '#2f3e46',
    },
    reseñas: {
        backgroundColor: '#84a98c',
        padding: 15,
        borderRadius: 20,
        borderColor: '#2f3e46',
        margin: 10,
        borderWidth: 1,
        marginBottom: 7,
    },
    img: {
        resizeMode: 'contain',
        width: 20,
    },
    sub: {
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 5,
        color: '#2f3e46',
    },
    linea: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
    },
    cont: {
        padding: 15,
        borderRadius: 20,
        borderColor: '#2f3e46',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: '#84a98c',
        margin: 10,
        borderWidth: 1,
    },
    contTexto: {
        backgroundColor: '#52796f',
        padding: 8,
        borderRadius: 20,
        marginBottom: 10,
        fontSize: 22,
        margin: 10,
        textAlign: 'center',
        color: '#2f3e46'
    },
});