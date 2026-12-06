import { Text, View, StyleSheet, Image, Pressable } from "react-native";
import Ionicons from '@react-native-vector-icons/ionicons'; // CAMBIO: Ícono de etiqueta (tag) usado en las demás pantallas

export default function CajaBase({
    nombre,
    hrs,
    calificacion,
    creador,
    categoria, // CAMBIO: Recibe el nombre de la categoría para mostrarlo junto al tag
    mostrarInformacion = true,
    mostrarEtiqueta = false,
    ancho = '48%',
    alto,
    ladoEtiqueta = 'flex-start',
    ocuparEspacio = false,
    imagenCorazon = require('../assets/img/corazon.png'),
    onPressCaja,
    onPressEtiqueta,
    onPressCorazon,
}) {

    return (
        <View style={[styles.container, { width: ancho, height: alto }]}>

            {mostrarInformacion ? (
                <Pressable onPress={onPressCaja}>
                    <View style={styles.corazon}>
                        <Text style={[styles.texto, { flex: 1, paddingRight: 6 }]}>{nombre}</Text>
                        {onPressCorazon ? (
                            <Pressable onPress={onPressCorazon} hitSlop={8}>
                                <Image
                                    source={imagenCorazon}
                                    style={styles.imgCorazon}
                                />
                            </Pressable>
                        ) : (
                            <Image
                                source={imagenCorazon}
                                style={styles.imgCorazon}
                            />
                        )}
                    </View>

                    <View style={styles.linea}>
                        <Image
                            source={require('../assets/img/Reloj.png')}
                            style={styles.imagen}
                        />
                        <Text style={styles.texto}>{hrs}</Text>
                    </View>

                    <View style={styles.linea}>
                        <Image
                            source={require('../assets/img/estrella.png')}
                            style={styles.imagen}
                        />
                        <Text style={styles.texto}>{calificacion}</Text>
                    </View>

                    <View style={styles.linea}>
                        <Image
                            source={require('../assets/img/Perfil.png')}
                            style={styles.imagen}
                        />
                        <Text style={styles.texto}>{creador}</Text>
                    </View>
                </Pressable>
            ) : (
                <Pressable
                    onPress={onPressCaja}
                    style={{ flex: 1, justifyContent: 'center' }}
                >
                    {nombre ? <Text style={styles.texto}>{nombre}</Text> : null}
                </Pressable>
            )}

            {mostrarEtiqueta && (
                <View style={[
                    styles.etiquetaContenedor,
                    {
                        alignItems: ladoEtiqueta,
                        flex: ocuparEspacio ? 1 : 0
                    }
                ]}>
                    {/* CAMBIO: Ícono pricetag rojo + nombre de categoría a un lado */}
                    <Pressable onPress={onPressEtiqueta} style={styles.tagRow}>
                        <Ionicons name="pricetag" size={18} color="#900" />
                        {mostrarInformacion && categoria ? (
                            <Text style={styles.textoTag} numberOfLines={1}>
                                {categoria}
                            </Text>
                        ) : null}
                    </Pressable>
                </View>
            )}

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#84a98c',
        padding: 16, // CAMBIO: Padding ligeramente ajustado para que textos y tag respiren bien
        borderRadius: 20,
        marginBottom: 12, // CAMBIO: Separación vertical uniforme entre tarjetas
    },
    linea: {
        flexDirection: 'row',
        paddingTop: 10,
        alignItems: 'center'
    },
    imagen: {
        width: 20,
        height: 20,
        resizeMode: 'contain',
        marginRight: 10,
        marginTop: 4,
    },
    corazon: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    imgCorazon: {
        width: 25,
        height: 20,
        resizeMode: 'contain',
    },
    // CAMBIO: Fila horizontal para el ícono de tag y el texto de categoría
    tagRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    textoTag: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#2f3e46',
        flexShrink: 1,
    },
    etiquetaContenedor: {
        marginTop: 14,
        justifyContent: 'flex-end',
    },
    texto: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#2f3e46',
    },
});