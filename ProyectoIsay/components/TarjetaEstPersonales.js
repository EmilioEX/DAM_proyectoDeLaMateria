import { View, StyleSheet } from 'react-native';
import { BubbleTextERG } from './BubbleTextERG.js';

// CAMBIO: Recibe métricas personales calculadas desde SQLite
export const TarjetaEstPersonales = ({ promedio = '0.0', intercambios = 0, horas = 0 }) => {
    return (
        <View style={styles.main}>
            <View style={styles.lista}>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        <BubbleTextERG texto="Puntuación Promedio" />
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto={String(promedio)} />
                    </View>
                </View>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        <BubbleTextERG texto="Intercambios Totales" />
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto={String(intercambios)} />
                    </View>
                </View>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        <BubbleTextERG texto="Horas Intercambiadas" />
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto={String(horas)} />
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    main: {
        backgroundColor: '#52796F',
        borderRadius: 15,
        padding: 12,
    },
    lista: {
        flexDirection: 'column',
        gap: 8,
    },
    elemento: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    etiqueta: {
        flex: 2,
    },
    valor: {
        flex: 1,
    },
});