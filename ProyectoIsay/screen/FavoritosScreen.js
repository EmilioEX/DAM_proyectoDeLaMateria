import { SafeAreaView, View, Text, StyleSheet, ScrollView } from "react-native";
import { useState, useCallback } from "react";
import BarraSuperior from "../components/BarraSuperior";
import TituloSeccion from "../components/TituloSeccion";
import BarraInferior from "../components/BarraInferior";
import CajaBase from "../components/CajaBase";
import { useRouter, useFocusEffect } from "expo-router";
import { useSesion } from "../app/_layout";
import { listarFavoritosUsuario, alternarFavorito } from "../repositories/intercambioRepository";

export default function FavoritosScreen() {
    const router = useRouter();
    const { usuario } = useSesion();
    const [favoritos, setFavoritos] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    const cargarFavoritos = useCallback(async () => {
        if (!usuario?.id_usuario) return;
        const lista = await listarFavoritosUsuario(usuario.id_usuario);
        setFavoritos(lista);
    }, [usuario?.id_usuario]);

    useFocusEffect(
        useCallback(() => {
            cargarFavoritos().catch((err) => console.error("Error al cargar favoritos:", err));
        }, [cargarFavoritos])
    );

    const termino = busqueda.trim().toLowerCase();
    const favoritosFiltrados = termino
        ? favoritos.filter(
              (item) =>
                  item.nombre_servicio?.toLowerCase().includes(termino) ||
                  item.nombre_categoria?.toLowerCase().includes(termino) ||
                  item.creador?.toLowerCase().includes(termino)
          )
        : favoritos;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.superior}>
                <BarraSuperior
                    valor={busqueda}
                    onChangeText={setBusqueda}
                    onBuscar={setBusqueda}
                    placeholder="Buscar en favoritos..."
                />
                <TituloSeccion titulo={'FAVORITOS'} mostrarAtras={true} />
            </View>
            <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.scroll}
            >
                <View style={styles.contenido}>
                    {favoritosFiltrados.length === 0 ? (
                        <Text style={styles.vacio}>
                            {termino
                                ? `Sin favoritos que coincidan con "${busqueda}".`
                                : "Aún no tienes cursos en favoritos."}
                        </Text>
                    ) : (
                        favoritosFiltrados.map((item) => (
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
                                ladoEtiqueta="flex-end"
                                esFavorito={true}
                                ancho="100%"
                                onPressCorazon={async () => {
                                    if (!usuario?.id_usuario) return;
                                    await alternarFavorito({
                                        idUsuario: usuario.id_usuario,
                                        idServicio: item.id_servicio,
                                    });
                                    await cargarFavoritos();
                                }}
                                onPressCaja={() =>
                                    router.push({
                                        pathname: "/curso/[id]/contenido",
                                        params: { id: item.id_servicio },
                                    })
                                }
                            />
                        ))
                    )}
                </View>
            </ScrollView>
            {/*<BarraInferior></BarraInferior>*/}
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