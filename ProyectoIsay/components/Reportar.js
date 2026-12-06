// CAMBIO: Se agregó TextInput para escribir reseñas o reportes y props de control
import { View, Text, StyleSheet, TextInput } from "react-native";
import Boton from "./Boton";

export default function Reporte({
    titulo,
    boton,
    valor,
    onChangeText,
    placeholder = "Escribe aquí...",
    onPress,
}) {
    return (
        <View style={styles.container}>
            <Text style={styles.texto}>{titulo}</Text>
            <View style={styles.contenido}>
                <TextInput
                    value={valor}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="#52796f"
                    multiline
                    style={styles.input}
                />
            </View>
            <Boton
                textoBoton={boton}
                onPress={onPress}
                style={{ width: '40%', alignSelf: 'flex-end' }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 15,
        borderRadius: 20,
        borderColor: '#2f3e46',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: '#84a98c',
        margin: 10,
        borderWidth: 1,
    },
    contenido: {
        backgroundColor: '#cad2c5',
        alignItems: 'flex-start',
        width: '100%',
        borderRadius: 20,
        padding: 10,
        minHeight: 100,
        marginBottom: 10,
    },
    // CAMBIO: Estilo del campo multilínea dentro de la tarjeta
    input: {
        width: '100%',
        minHeight: 80,
        color: '#2f3e46',
        fontSize: 14,
        textAlignVertical: 'top',
    },
    texto: {
        backgroundColor: '#52796f',
        padding: 8,
        borderRadius: 20,
        alignSelf: 'flex-start',
        marginBottom: 10,
        fontSize: 16,
        color: '#2f3e46',
        fontWeight: 'bold',
    },
});