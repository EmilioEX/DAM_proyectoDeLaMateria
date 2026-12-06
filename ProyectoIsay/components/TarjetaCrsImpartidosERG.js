import { View, Pressable, StyleSheet } from 'react-native';
import { TextoERG } from './TextoERG.js';
import { EncabezadoERG } from './EncabezadoERG.js';
import { BtnERG } from './BtnERG.js';
import Ionicons from '@react-native-vector-icons/ionicons';

// CAMBIO: Recibe nombre, hrs, calificacion y categoria reales del curso impartido
export const TarjetaCrsImpartidosERG = ({
    onPress,
    nombre = 'Nombre',
    hrs = 'Hrs',
    calificacion = 'Calificación',
    categoria = 'Categoría',
}) => {
    const Contenedor = onPress ? Pressable : View;
    return (
        <Contenedor style={styles.main} {...(onPress ? { onPress } : {})}>
            <View style={styles.boxRow}>
                <EncabezadoERG texto={nombre} style={{ alignItems: 'flex-start' }} />
            </View>
            <View style={styles.boxRow}>
                <Ionicons name="time-outline" size={22} color="#000" />
                <TextoERG texto={hrs} />
            </View>
            <View style={styles.boxRow}>
                <Ionicons name="star" size={22} color="orange" />
                <TextoERG texto={calificacion} />
            </View>
            <View style={styles.footer}>
                <View style={styles.boxBtn}>
                    <BtnERG texto="Ver detalles" onPress={onPress} />
                </View>
                <View style={[styles.boxRow, { alignSelf: "flex-end" }]}>
                    <Ionicons name="pricetag" size={22} color="#900" />
                    <TextoERG texto={categoria} />
                </View>
            </View>
        </Contenedor>
    );
};

const styles = StyleSheet.create({
    main: {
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
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 5,
    },
    boxBtn: {
        alignSelf: 'flex-start',
    },
});