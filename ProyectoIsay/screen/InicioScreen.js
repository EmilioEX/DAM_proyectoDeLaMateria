// SCREEN PARA EL INICIO

import { SafeAreaView, View, Text, StyleSheet, ScrollView } from "react-native";
import { useState, useCallback, useEffect } from "react"; // CAMBIO: useEffect para sincronizar parámetro q
import { useRouter, useFocusEffect, useLocalSearchParams } from "expo-router"; // CAMBIO: useLocalSearchParams
import BarraSuperior from "../components/BarraSuperior";
import TituloSeccion from "../components/TituloSeccion";
import BarraInferior from "../components/BarraInferior";
import CajaBase from "../components/CajaBase";
import { listarServiciosActivos } from "../repositories/servicioRepository";

export default function InicioScreen() {
    const router = useRouter();
    const { q } = useLocalSearchParams();

    const [servicios, setServicios] = useState([]);
    // CAMBIO: Estado para filtrar cursos desde la barra superior
    const [busqueda, setBusqueda] = useState(q ? String(q) : "");

    useEffect(() => {
        if (q !== undefined) {
            setBusqueda(String(q));
        }
    }, [q]);

    useFocusEffect(
        useCallback(() => {
            let activo = true;
            async function cargarServicios() {
                try {
                    const datos = await listarServiciosActivos();
                    if (activo) setServicios(datos);
                } catch (error) {
                    console.error("Error al cargar servicios en Inicio:", error);
                }
            }
            cargarServicios();
            return () => {
                activo = false;
            };
        }, [])
    );

    // CAMBIO: Filtrado instantáneo por nombre, categoría o creador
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
                {/* CAMBIO: BarraSuperior conectada al estado busqueda */}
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