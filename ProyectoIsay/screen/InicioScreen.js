// SCREEN PARA EL INICIO

import { SafeAreaView, View, Text, StyleSheet, ScrollView, Alert } from "react-native";
import { useState, useCallback, useEffect } from "react";
import { useRouter, useFocusEffect, useLocalSearchParams } from "expo-router";
import BarraSuperior from "../components/BarraSuperior";
import TituloSeccion from "../components/TituloSeccion";
import BarraInferior from "../components/BarraInferior";
import CajaBase from "../components/CajaBase";
import { useSesion } from "../app/_layout";
import { listarServiciosActivos } from "../repositories/servicioRepository";
import { listarIdsFavoritosUsuario, alternarFavorito } from "../repositories/intercambioRepository";

export default function InicioScreen() {
    const router = useRouter();
    const { q } = useLocalSearchParams();
    const { usuario } = useSesion();

    const [servicios, setServicios] = useState([]);
    const [favoritosIds, setFavoritosIds] = useState([]);
    const [busqueda, setBusqueda] = useState(q ? String(q) : "");

    useEffect(() => {
        if (q !== undefined) {
            setBusqueda(String(q));
        }
    }, [q]);

    useFocusEffect(
        useCallback(() => {
            let activo = true;
            async function cargarDatos() {
                try {
                    const [datos, favs] = await Promise.all([
                        listarServiciosActivos(),
                        usuario?.id_usuario
                            ? listarIdsFavoritosUsuario(usuario.id_usuario)
                            : Promise.resolve([]),
                    ]);
                    if (!activo) return;
                    setServicios(datos);
                    setFavoritosIds(favs);
                } catch (error) {
                    console.error("Error al cargar servicios en Inicio:", error);
                }
            }
            cargarDatos();
            return () => {
                activo = false;
            };
        }, [usuario?.id_usuario])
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
            console.error("Error al actualizar favorito en Inicio:", error);
        }
    }

    const termino = busqueda.trim().toLowerCase();
    const serviciosFiltrados = termino
        ? servicios.filter(
              (item) =>
                  item.nombre_servicio?.toLowerCase().includes(termino) ||
                  item.nombre_categoria?.toLowerCase().includes(termino) ||
                  item.creador?.toLowerCase().includes(termino)
          )
        : servicios;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.superior}>
                <BarraSuperior
                    valor={busqueda}
                    onChangeText={setBusqueda}
                    onBuscar={setBusqueda}
                    placeholder="Buscar curso, categoría..."
                />
                <TituloSeccion titulo={'INICIO'} />
            </View>
            <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.scroll}
            >
                <View style={styles.contenido}>
                    {serviciosFiltrados.length === 0 ? (
                        <Text style={styles.vacio}>
                            {termino
                                ? `No se encontraron cursos para "${busqueda}".`
                                : "No hay cursos disponibles por el momento."}
                        </Text>
                    ) : (
                        serviciosFiltrados.map((item) => (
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
                                categoria={item.nombre_categoria}
                                mostrarInformacion={true}
                                mostrarEtiqueta={true}
                                ladoEtiqueta="flex-start"
                                esFavorito={favoritosIds.includes(item.id_servicio)}
                                onPressCorazon={() => manejarAlternarFavorito(item.id_servicio)}
                                onPressCaja={() =>
                                    router.push({
                                        pathname: "/curso/[id]/solicitar",
                                        params: { id: item.id_servicio },
                                    })
                                }
                                onPressEtiqueta={() =>
                                    router.push({
                                        pathname: "/explorar/[categoria]",
                                        params: {
                                            categoria: item.id_categoria,
                                            nombreCategoria: item.nombre_categoria,
                                        },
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
    vacio: {
        width: '100%',
        textAlign: 'center',
        color: '#354f52',
        fontWeight: 'bold',
        paddingVertical: 20,
    },
});