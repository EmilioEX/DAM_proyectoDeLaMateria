import { StyleSheet, Text, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, usePathname, useNavigation } from "expo-router";

export default function TituloSeccion({ titulo, mostrarAtras = false }) {

    const router = useRouter();

    const pathname = usePathname();
    const navigation = useNavigation();

    const regresar = () => {
    if (pathname.startsWith('/curso') && navigation.getState().routes.length > 1) {
        navigation.popToTop();
    }
    router.back();
};

    return (
        <View style={styles.contenedor}>

            <Text style={styles.titulo}>{titulo}</Text>

            {mostrarAtras && (
                <Pressable
                    style={styles.botonAtras}
                    onPress={regresar}
                >
                    <Ionicons
                        name="chevron-back"
                        size={26}
                        color="#354f52"
                    />
                </Pressable>
            )}

        </View>
    );
}

//"#cad2c5","#84a98c","#52796f","#354f52","#2f3e46"
const styles = StyleSheet.create({
    contenedor: {
        width: '90%',
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
    },
    titulo: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderRadius: 20,
        padding: 3,
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 28,
        width: '100%',
        color: '#354f52',
        borderColor: '#354f52',
    },
    botonAtras: {
        position: 'absolute',
        left: 12,
        padding: 5,
    }
});