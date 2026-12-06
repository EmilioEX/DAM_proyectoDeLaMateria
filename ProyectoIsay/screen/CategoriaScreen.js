import { SafeAreaView, View, Text, StyleSheet, ScrollView } from "react-native";
import { useState, useCallback } from "react";
import BarraSuperior from "../components/BarraSuperior";
import BarraInferior from "../components/BarraInferior";
import TituloSeccion from "../components/TituloSeccion";
import CajaBase from "../components/CajaBase";
import { useRouter, useFocusEffect } from "expo-router";
// CAMBIO: Importa listarCategoriasConCursos en lugar de listarCategoriasActivas
import { listarCategoriasConCursos } from "../repositories/servicioRepository";

export default function CategoriaScreen() {
    const router = useRouter();
    const [categorias, setCategorias] = useState([]);
    const [busqueda, setBusqueda] = useState("");

    useFocusEffect(
        useCallback(() => {
            let activo = true;
            async function cargarCategorias() {
                try {
                    const datos = await listarCategoriasConCursos();
                    if (activo) setCategorias(datos);
                } catch (error) {
                    console.error("Error al cargar categorías:", error);
                }
            }
            cargarCategorias();
            return () => {
                activo = false;
            };
        }, [])
    );

    const termino = busqueda.trim().toLowerCase();
    const categoriasFiltradas = termino
        ? categorias.filter((c) => c.nombre_categoria?.toLowerCase().includes(termino))
        : categorias;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.superior}>
                <BarraSuperior
                    valor={busqueda}
                    onChangeText={setBusqueda}
                    onBuscar={setBusqueda}
                    placeholder="Buscar categoría..."
                />
                <TituloSeccion titulo={'CATEGORÍA'} mostrarAtras={true} />
            </View>
            <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.scroll}
            >
                <View style={styles.contenido}>
                    {categoriasFiltradas.length === 0 ? (
                        <Text style={styles.vacio}>No se encontraron categorías con cursos disponibles.</Text>
                    ) : (
                        categoriasFiltradas.map((item) => (
                            <CajaBase
                                key={item.id_categoria}
                                nombre={item.nombre_categoria}
                                categoria={item.nombre_categoria}
                                mostrarInformacion={false}
                                mostrarEtiqueta={true}
                                alto={130}
                                ladoEtiqueta="flex-start"
                                ocuparEspacio={true}
                                onPressCaja={() =>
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
    superior: {
        width: '100%',
        alignItems: 'center',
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