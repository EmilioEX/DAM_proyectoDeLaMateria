import { View, StyleSheet, Pressable } from 'react-native';
import { BubbleTextERG } from './BubbleTextERG.js';
import { TextoERG } from './TextoERG.js';
import { EncabezadoERG } from './EncabezadoERG.js';
import Ionicons from '@react-native-vector-icons/ionicons';

// CAMBIO: Recibe los datos del movimiento o curso tomado
export const TarjetaResumenCreditosERG = ({
    onPress,
    etiquetaSuperior = '+- # Créditos',
    nombre = 'Nombre',
    hrs = 'Hrs',
    calificacion = 'Calificación',
    creador = 'Creador',
    categoria = 'Categoría',
    esFavorito = false,
}) => {
    const Contenedor = onPress ? Pressable : View;

    return (
        <View style={styles.main}>
            <View style={styles.boxBubble}>
                <BubbleTextERG texto={etiquetaSuperior} />
            </View>
            <Contenedor style={styles.card} {...(onPress ? { onPress } : {})}>
                <View style={styles.boxRow}>
                    <EncabezadoERG texto={nombre} style={{ alignItems: 'flex-start' }} />
                    <View style={{ alignSelf: 'flex-start' }}>
                        <Ionicons
                            name={esFavorito ? 'heart' : 'heart-outline'}
                            size={28}
                            color={esFavorito ? '#900' : '#000'}
                        />
                    </View>
                </View>
                <View style={styles.boxRow}>
                    <Ionicons name="time-outline" size={22} color="#000" />
                    <TextoERG texto={hrs} />
                </View>
                <View style={styles.boxRow}>
                    <Ionicons name="star" size={22} color="orange" />
                    <TextoERG texto={calificacion} />
                </View>
                <View style={styles.boxRow}>
                    <Ionicons name="person" size={22} color="#fff" />
                    <TextoERG texto={creador} />
                </View>
                <View style={[styles.boxRow, { alignSelf: 'flex-end' }]}>
                    <Ionicons name="pricetag" size={22} color="#900" />
                    <TextoERG texto={categoria} />
                </View>
            </Contenedor>
        </View>
    );
};

const styles = StyleSheet.create({
    main: {
        flexDirection: 'column',
        gap: 8,
    },
    boxBubble: {
        alignSelf: 'flex-start',
    },
    card: {
        flexDirection: 'column',
        backgroundColor: '#84a98c',
        borderRadius: 15,
        padding: 18,
        gap: 5,
    },
    boxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
});