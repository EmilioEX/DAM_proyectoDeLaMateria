import { View, StyleSheet } from 'react-native';
import { BubbleTextERG } from './BubbleTextERG.js';

// CAMBIO: Recibe disponibles, ganados y gastados desde SQLite
export const TarjetaCreditosERG = ({ disponibles = 0, ganados = 0, gastados = 0 }) => {
    return (
        <View style={styles.main}>
            <View style={styles.lista}>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        <BubbleTextERG texto="Créditos Disponibles" />
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto={String(disponibles)} />
                    </View>
                </View>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        <BubbleTextERG texto="Créditos Ganados" />
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto={String(ganados)} />
                    </View>
                </View>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        {/* CAMBIO: Se corrigió la etiqueta duplicada a Créditos Gastados */}
                        <BubbleTextERG texto="Créditos Gastados" />
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto={String(gastados)} />
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    main: {
        backgroundColor: '#52796f',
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