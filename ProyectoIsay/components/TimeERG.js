import { useState, useCallback } from 'react';
import { View, StyleSheet, Text, Pressable } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter, useFocusEffect } from 'expo-router';
import { getUsuarioActual } from '../repositories/sesionState'; // CAMBIO: Sin importar app/_layout
import { obtenerResumenCreditos } from '../repositories/intercambioRepository';

export const TimeERG = () => {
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
                .catch((err) => console.error("Error al cargar créditos en TimeERG:", err));

            return () => {
                activo = false;
            };
        }, [])
    );

    return (
        <Pressable style={styles.main} onPress={() => router.push('/creditos')}>
            <View style={{ paddingRight: 5 }}>
                <Ionicons name="time-outline" size={22} color="#cad2c5" />
            </View>
            <Text style={styles.txt}>{creditos}</Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    main: {
        alignSelf: "flex-start",
        backgroundColor: "#354f52",
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderRadius: 25,
        paddingHorizontal: 10,
    },
    txt: {
        color: "#cad2c5",
        fontSize: 16,
        fontWeight: 700,
    }
});