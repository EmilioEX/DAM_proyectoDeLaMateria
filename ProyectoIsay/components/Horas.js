// COMPONENTE PARA MOSTRAR LAS HORAS / CRÉDITOS

import { useState, useCallback } from "react";
import { Pressable, Text, View, StyleSheet, Image } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { getUsuarioActual } from "../repositories/sesionState"; // CAMBIO: Sin importar app/_layout
import { obtenerResumenCreditos } from "../repositories/intercambioRepository";

export default function Horas({ hrs }) {
    const router = useRouter();
    const [creditos, setCreditos] = useState(() => getUsuarioActual()?.creditos ?? 0);

    useFocusEffect(
        useCallback(() => {
            let activo = true;
            const user = getUsuarioActual();
            if (!user?.id_usuario) return;

            obtenerResumenCreditos(user.id_usuario)
                .then((res) => {
                    if (activo) {
                        setCreditos(res.disponibles);
                    }
                })
                .catch((err) => console.error("Error al cargar créditos en Horas:", err));

            return () => {
                activo = false;
            };
        }, [])
    );

    const valorMostrar = hrs !== undefined ? hrs : creditos;

    return (
        <View style={styles.container}>
            <Pressable
                style={styles.press}
                onPress={() => router.push('/creditos')}
            >
                <Image
                    source={require('../assets/img/Reloj.png')}
                    style={styles.reloj}
                />
                <Text style={styles.horas}>{valorMostrar}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'flex-start',
    },
    press: {
        flexDirection: 'row',
        backgroundColor: '#354f52',
        borderRadius: 20,
        alignItems: 'center',
        borderWidth: 1,
        height: 40,
        paddingRight: 10,
        borderColor: '#2f3e46',
    },
    reloj: {
        backgroundColor: '#cad2c5',
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#cad2c5',
        margin: 6,
        width: 25,
        height: 25,
    },
    horas: {
        marginLeft: 2,
        color: '#cad2c5',
        fontWeight: 'bold',
        fontSize: 16,
    }
});