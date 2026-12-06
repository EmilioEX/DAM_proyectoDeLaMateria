import { SafeAreaView, View, Text, StyleSheet, ScrollView, Image, Alert } from "react-native";
import { useState, useCallback } from "react";
import { useLocalSearchParams, useFocusEffect, useRouter } from "expo-router";
import BarraSuperior from "../components/BarraSuperior";
import TituloSeccion from "../components/TituloSeccion";
import BarraInferior from "../components/BarraInferior";
import CajaBase from "../components/CajaBase";
import CajaDesc from "../components/CajaDesc";
import Boton from "../components/Boton";
import Reporte from "../components/Reportar";
import { useSesion } from "../app/_layout";
import {
    obtenerDetalleServicio,
    solicitarServicio,
    crearReporte,
    alternarFavorito,
    esServicioFavorito,
} from "../repositories/intercambioRepository";

export default function SolicitarCursoScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { usuario } = useSesion();

    const [servicio, setServicio] = useState(null);
    const [resenas, setResenas] = useState([]);
    const [textoReporte, setTextoReporte] = useState('');
    const [esFavorito, setEsFavorito] = useState(false);

    useFocusEffect(
        useCallback(() => {
            let activo = true;
            const idCurso = Number(id);

            // CAMBIO: Si la ruta se abre sin un ID válido al usar gestos de retroceso, regresa automáticamente
            if (!id || Number.isNaN(idCurso) || idCurso <= 0) {
                if (router.canGoBack()) {
                    router.back();
                } else {
                    router.replace("/(Tabs)/inicio");
                }
                return () => {
                    activo = false;
                };
            }

            Promise.all([
                obtenerDetalleServicio(idCurso),
                usuario?.id_usuario
                    ? esServicioFavorito({ idUsuario: usuario.id_usuario, idServicio: idCurso })
                    : Promise.resolve(false),
            ])
                .then(([data, favoritoActivo]) => {
                    if (!activo) return;
                    if (data) {
                        setServicio(data.servicio);
                        setResenas(data.resenas);
                    }
                    setEsFavorito(Boolean(favoritoActivo));
                })
                .catch((err) => console.error("Error al cargar curso:", err));

            return () => {
                activo = false;
            };
        }, [id, usuario?.id_usuario, router])
    );

    async function manejarSolicitar() {
        if (!usuario?.id_usuario) {
            Alert.alert("Sesión requerida", "Inicia sesión para solicitar un curso.");
            return;
        }
        if (!servicio) return;

        try {
            await solicitarServicio({
                idUsuario: usuario.id_usuario,
                idServicio: servicio.id_servicio,
            });
            Alert.alert("Solicitud enviada", "Tu solicitud quedó registrada como pendiente.", [
                { text: "OK", onPress: () => router.back() },
            ]);
        } catch (error) {
            const msg = String(error?.message || error);
            if (msg.includes("No puedes solicitar un servicio creado por ti mismo")) {
                Alert.alert("Acción no permitida", "No puedes solicitar un curso creado por ti mismo.");
            } else if (msg.includes("YA_SOLICITADO")) {
                Alert.alert("Solicitud existente", "Ya tienes una solicitud activa para este curso.");
            } else {
                Alert.alert("Error", msg);
            }
        }
    }

    async function manejarEnviarReporte() {
        if (!usuario?.id_usuario) {
            Alert.alert("Sesión requerida", "Inicia sesión para reportar un problema.");
            return;
        }
        if (!textoReporte.trim()) {
            Alert.alert("Campo vacío", "Describe el problema antes de enviar.");
            return;
        }

        try {
            await crearReporte({
                idUsuario: usuario.id_usuario,
                idServicio: servicio?.id_servicio || null,
                motivo: `Reporte en curso: ${servicio?.nombre_servicio || 'General'}`,
                descripcion: textoReporte,
            });
            setTextoReporte('');
            Alert.alert("Reporte enviado", "Tu reporte fue registrado para revisión del administrador.");
        } catch (error) {
            Alert.alert("Error al reportar", String(error?.message || error));
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.superior}>
                <BarraSuperior />
                <TituloSeccion
                    titulo={'SOLICITAR CURSO'}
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
                        categoria={servicio?.nombre_categoria}
                        mostrarInformacion={true}
                        mostrarEtiqueta={true}
                        ancho="100%"
                        ladoEtiqueta="flex-end"
                        esFavorito={esFavorito}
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
                        onPressCorazon={async () => {
                            if (!usuario?.id_usuario || !servicio) {
                                Alert.alert("Sesión requerida", "Inicia sesión para guardar cursos en favoritos.");
                                return;
                            }
                            try {
                                const estado = await alternarFavorito({
                                    idUsuario: usuario.id_usuario,
                                    idServicio: servicio.id_servicio,
                                });
                                setEsFavorito(estado);
                            } catch (error) {
                                console.error("Error al alternar favorito:", error);
                            }
                        }}
                    />
                    <CajaDesc
                        nombre={servicio?.descripcion || 'Sin descripción disponible.'}
                    />
                </View>

                <Boton
                    style={{ width: '70%' }}
                    textoBoton={'SOLICITAR'}
                    onPress={manejarSolicitar}
                />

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
                                : 'Sin calificaciones aún'}
                        </Text>
                    </View>
                    {resenas.length === 0 ? (
                        <CajaDesc
                            nombre={'Aún no hay reseñas para este curso.'}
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

                <Reporte
                    titulo={'Reportar Problema'}
                    boton={'Enviar'}
                    valor={textoReporte}
                    onChangeText={setTextoReporte}
                    placeholder={'Describe el problema con este curso...'}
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
        color: '#354f52',
    },
    reseñas: {
        backgroundColor: '#84a98c',
        padding: 15,
        borderRadius: 20,
        borderColor: '#2f3e46',
        margin: 10,
        borderWidth: 1,
        marginBottom: 50,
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
        marginBottom: 5,
    }
});