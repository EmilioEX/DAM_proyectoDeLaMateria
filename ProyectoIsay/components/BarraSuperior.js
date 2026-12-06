// Barra superior (Unión de créditos, buscador y perfil)

import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import Horas from "./Horas";
import Buscador from "./Buscador";
import Perfil from "./Perfil";

export default function BarraSuperior({
    valor,
    onChangeText,
    onBuscar,
    placeholder = "Buscar",
}) {
    const router = useRouter();
    const [busquedaGlobal, setBusquedaGlobal] = useState("");

    const esControlado = valor !== undefined;

    function manejarBusquedaGlobal(texto) {
        if (onBuscar) {
            onBuscar(texto);
            return;
        }
        router.push({
            pathname: "/(Tabs)/inicio",
            params: { q: texto },
        });
    }

    return (
        <View style={styles.barra}>
            <Horas />
            <Buscador
                valor={esControlado ? valor : busquedaGlobal}
                onChangeText={esControlado ? onChangeText : setBusquedaGlobal}
                onBuscar={esControlado ? onBuscar : manejarBusquedaGlobal}
                placeholder={placeholder}
            />
            <Perfil />
        </View>
    );
}

const styles = StyleSheet.create({
    barra: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: '90%',
        gap: 10,
    }
});