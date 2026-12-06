import { StatusBar } from 'expo-status-bar';
import React, { useState, useCallback } from 'react';
import { StyleSheet, View, ScrollView, Text, Pressable, Alert } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { TituloTarjetaERG } from '../components/TituloTarjetaERG.js';
import { TarjetaMainERG } from '../components/TarjetaMainERG.js';
import { BubbleTextERG } from '../components/BubbleTextERG.js';
import { EncabezadoERG } from '../components/EncabezadoERG.js';
import { TextoERG } from '../components/TextoERG.js';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSesion } from '../app/_layout';
import {
    listarSolicitudesRecibidas,
    responderSolicitud,
} from '../repositories/intercambioRepository';

export default function CursosImpartidosSolicitudes() {
    const router = useRouter();
    const { usuario } = useSesion();
    const [solicitudes, setSolicitudes] = useState([]);

    const cargarSolicitudes = useCallback(async () => {
        if (!usuario?.id_usuario) return;
        const lista = await listarSolicitudesRecibidas(usuario.id_usuario);
        setSolicitudes(lista);
    }, [usuario?.id_usuario]);

    useFocusEffect(
        useCallback(() => {
            cargarSolicitudes().catch((err) => console.error('Error al cargar solicitudes:', err));
        }, [cargarSolicitudes])
    );

    async function manejarRespuesta(idSolicitud, accion) {
        try {
            await responderSolicitud({ idSolicitud, accion });
            await cargarSolicitudes();
            Alert.alert(
                accion === 'aceptada' ? 'Solicitud aceptada' : 'Solicitud rechazada',
                accion === 'aceptada'
                    ? 'Se registró el intercambio y se actualizaron los créditos.'
                    : 'La solicitud fue marcada como rechazada.'
            );
        } catch (error) {
            Alert.alert('Error', String(error?.message || error));
        }
    }

    return (
        <SafeAreaProvider>
            <SafeAreaView style={styles.safe}>
                <View style={styles.container}>
                    <TituloTarjetaERG texto="CURSOS IMPARTIDOS" />

                    <TarjetaMainERG>
                        <View style={styles.encabezado}>
                            {/* Barra de pestañas idéntica a PestERG con "Solicitudes" activa */}
                            <View style={styles.tabsPill}>
                                <Pressable
                                    onPress={() => router.replace('/perfil/cursosImpartidos')}
                                    style={styles.tabBtn}
                                >
                                    <Text style={styles.tabTexto}>Cursos Impartidos</Text>
                                </Pressable>

                                <View style={[styles.tabBtn, styles.tabActivo]}>
                                    <Text style={styles.tabTexto}>Solicitudes</Text>
                                </View>
                            </View>

                            <View style={styles.boxBubble}>
                                <BubbleTextERG texto={`${solicitudes.length} Solicitudes`} />
                            </View>
                        </View>

                        <ScrollView
                            style={styles.scroll}
                            contentContainerStyle={styles.scrollContenido}
                            showsVerticalScrollIndicator={false}
                        >
                            {solicitudes.length === 0 ? (
                                <Text style={styles.vacio}>No tienes solicitudes pendientes.</Text>
                            ) : (
                                solicitudes.map((item) => (
                                    <View key={item.id_solicitud} style={styles.card}>
                                        <View style={styles.boxRow}>
                                            <EncabezadoERG
                                                texto={item.nombre_servicio}
                                                style={{ alignItems: 'flex-start' }}
                                            />
                                        </View>

                                        <View style={styles.boxRow}>
                                            <Ionicons name="person" size={20} color="#fff" />
                                            <TextoERG texto={item.nombre_solicitante} />
                                        </View>

                                        <View style={styles.boxRow}>
                                            <Ionicons name="time-outline" size={20} color="#000" />
                                            <TextoERG texto={`${item.duracion_horas} hrs`} />
                                        </View>

                                        <View style={styles.footer}>
                                            <Pressable
                                                onPress={() => manejarRespuesta(item.id_solicitud, 'aceptada')}
                                                style={[styles.btnAccion, styles.btnAceptar]}
                                            >
                                                <Text style={styles.txtBtnAccion}>Aceptar</Text>
                                            </Pressable>

                                            <Pressable
                                                onPress={() => manejarRespuesta(item.id_solicitud, 'rechazada')}
                                                style={[styles.btnAccion, styles.btnRechazar]}
                                            >
                                                <Text style={styles.txtBtnAccion}>Rechazar</Text>
                                            </Pressable>
                                        </View>
                                    </View>
                                ))
                            )}
                        </ScrollView>
                    </TarjetaMainERG>

                    <StatusBar style="auto" />
                </View>
            </SafeAreaView>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: '#84a98c',
        alignItems: 'center',
    },
    container: {
        flex: 1,
        width: '100%',
        padding: 15,
        gap: 15,
    },
    encabezado: {
        gap: 12,
        marginBottom: 12,
    },
    tabsPill: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        backgroundColor: '#52796f',
        borderRadius: 25,
        borderWidth: 1.5,
        borderColor: '#2f3e46',
        paddingVertical: 10,
        paddingHorizontal: 14,
    },
    tabBtn: {
        paddingBottom: 2,
    },
    tabActivo: {
        borderBottomWidth: 2,
        borderBottomColor: '#2f3e46',
    },
    tabTexto: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 15,
    },
    boxBubble: {
        alignSelf: 'flex-start',
    },
    scroll: {
        flex: 1,
    },
    scrollContenido: {
        gap: 15,
        paddingBottom: 10,
    },
    card: {
        flexDirection: 'column',
        backgroundColor: '#84a98c',
        borderRadius: 15,
        padding: 18,
        gap: 6,
    },
    boxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
        marginTop: 8,
    },
    btnAccion: {
        flex: 1,
        borderRadius: 20,
        borderWidth: 1.5,
        paddingVertical: 7,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnAceptar: {
        backgroundColor: '#52796f',
        borderColor: '#2f3e46',
    },
    btnRechazar: {
        backgroundColor: '#8c3b3b',
        borderColor: '#2f3e46',
    },
    txtBtnAccion: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    vacio: {
        textAlign: 'center',
        color: '#2f3e46',
        fontWeight: 'bold',
        marginTop: 20,
    },
});