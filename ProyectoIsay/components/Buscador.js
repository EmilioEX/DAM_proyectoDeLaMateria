import { useState } from "react";
import { View, TextInput, Pressable, StyleSheet } from "react-native";
import Ionicons from '@react-native-vector-icons/ionicons';

export default function Buscador({
    valor,
    funcion,
    onChangeText,
    onBuscar,
    placeholder = "Buscar",
}) {
    const [interno, setInterno] = useState("");
    const texto = valor !== undefined ? valor : interno;

    function manejarCambio(nuevoTexto) {
        if (valor === undefined) {
            setInterno(nuevoTexto);
        }
        if (onChangeText) onChangeText(nuevoTexto);
        if (funcion) funcion(nuevoTexto);
    }

    function ejecutarBusqueda() {
        if (onBuscar) onBuscar(texto);
    }

    return (
        <View style={styles.container}>
            <TextInput
                value={texto}
                onChangeText={manejarCambio}
                placeholder={placeholder}
                placeholderTextColor="#52796f"
                returnKeyType="search"
                onSubmitEditing={ejecutarBusqueda}
                style={styles.input}
            />

            {texto.length > 0 && (
                <Pressable
                    onPress={() => {
                        manejarCambio("");
                        if (onBuscar) onBuscar("");
                    }}
                    hitSlop={8}
                    style={{ marginRight: 6 }}
                >
                    <Ionicons name="close-circle" size={18} color="#52796f" />
                </Pressable>
            )}

            <Pressable onPress={ejecutarBusqueda} hitSlop={8}>
                <Ionicons name="search" size={20} color="#2f3e46" />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#2f3e46',
        height: 40,
        paddingHorizontal: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#2f3e46',
        paddingVertical: 0,
    },
});