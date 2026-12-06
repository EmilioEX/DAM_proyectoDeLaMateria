import { SafeAreaView, View, Text, StyleSheet, ScrollView, Alert } from "react-native";
import { useState, useCallback } from "react";
import BarraSuperior from "../components/BarraSuperior";
import TituloSeccion from "../components/TituloSeccion";
import BarraInferior from "../components/BarraInferior";
import CajaBase from "../components/CajaBase";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { useSesion } from "../app/_layout";
import {
    listarServiciosPorCategoria,
    obtenerCategoriaPorId,
} from "../repositories/servicioRepository";
import {
    listarIdsFavoritosUsuario,
    alternarFavorito,
} from "../repositories/intercambioRepository";

export default function CursoDispScreen() {
    const router = useRouter();
    const { categoria, nombreCategoria } = useLocalSearchParams();
    const { usuario } = useSesion();

    const [cursos, setCursos] = useState([]);
    const [favoritosIds, setFavoritosIds] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [tituloCategoria, setTituloCategoria] = useState(
        nombreCategoria ? String(nombreCategoria).toUpperCase() : "CATEGORÍA"
    );

    useFocusEffect(
        useCallback(() => {
            let activo = true;
            async function cargarCursosCategoria() {
                if (!categoria) return;
                try {
                    const [lista, catInfo, favs] = await Promise.all([
                        listarServiciosPorCategoria(categoria),
                        obtenerCategoriaPorId(categoria),
                        usuario?.id_usuario
                            ? listarIdsFavoritosUsuario(usuario.id_usuario)
                            : Promise.resolve([]),
                    ]);
                    if (!activo) return;
                    setCursos(lista);
                    setFavoritosIds(favs);
                    if (catInfo?.nombre_categoria) {
                        setTituloCategoria(catInfo.nombre_categoria.toUpperCase());
                    }
                } catch (error) {
                    console.error("Error al cargar cursos por categoría:", error);
                }
            }
            cargarCursosCategoria();
            return () => {
                activo = false;
            };
        }, [categoria, usuario?.id_usuario])
    );

    async function manejarAlternarFavorito(idServicio) {
        if (!usuario?.id_usuario) {
            Alert.alert("Sesión requerida", "Inicia sesión para guardar cursos en favoritos.");
            return;
        }
        try {
            const quedoFavorito = await alternarFavorito({
                idUsuario: usuario.id_usuario,
                idServicio,
            });
            setFavoritosIds((prev) =>
                quedoFavorito
                    ? [...new Set([...prev, idServicio])]
                    : prev.filter((idFav) => idFav !== idServicio)
            );
        } catch (error) {
            console.error("Error al actualizar favorito en categoría:", error);
        }
    }

    const termino = busqueda.trim().toLowerCase();
    const cursosFiltrados = termino
        ? cursos.filter(
              (item) =>
                  item.nombre_servicio?.toLowerCase().includes(termino) ||
                  item.creador?.toLowerCase().includes(termino)
          )
        : cursos;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.superior}>
                <BarraSuperior
                    valor={busqueda}
                    onChangeText={setBusqueda}
                    onBuscar={setBusqueda}
                    placeholder="Buscar en esta categoría..."
                />
                <TituloSeccion titulo={'CURSOS DISPONIBLES'} mostrarAtras={true} />
            </View>
            <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.scroll}
            >
                <Text style={styles.texto}>{tituloCategoria}</Text>
                <View style={styles.contenido}>
                    {cursosFiltrados.length === 0 ? (
                        <Text style={styles.vacio}>
                            {termino
                                ? `Sin resultados para "${busqueda}".`
                                : "Aún no hay cursos publicados en esta categoría."}
                        </Text>
                    ) : (
                        cursosFiltrados.map((item) => (
                            <CajaBase
                                key={item.id_servicio}
                                nombre={item.nombre_servicio}
                                hrs={`${item.duracion_horas} hrs`}
                                calificacion={
                                    item.calificacion_promedio > 0
                                        ? `${item.calificacion_promedio} ★`
                                        : 'Sin calif.'
                                }
                                creador={item.creador}
                                mostrarInformacion={true}
                                mostrarEtiqueta={false}
                                ancho="100%"
                                esFavorito={favoritosIds.includes(item.id_servicio)}
                                onPressCorazon={() => manejarAlternarFavorito(item.id_servicio)}
                                onPressCaja={() =>
                                    router.push({
                                        pathname: "/curso/[id]/solicitar",
                                        params: { id: item.id_servicio },
                                    })
                                }
                            />
                        ))
                    )}
                </View>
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
        width: '100%',
        padding: 15,
        borderRadius: 20,
        borderColor: '#2f3e46',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    texto: {
        textAlign: 'center',
        fontWeight: 'bold',
        marginTop: 10,
        fontSize: 22,
        color: '#354f52',
    },
    vacio: {
        width: '100%',
        textAlign: 'center',
        color: '#354f52',
        fontWeight: 'bold',
        paddingVertical: 20,
    },
});