import { Text, View, StyleSheet, Image, Pressable } from "react-native";
import Ionicons from '@react-native-vector-icons/ionicons';

export default function CajaBase({
    nombre,
    hrs,
    calificacion,
    creador,
    categoria,
    mostrarInformacion = true,
    mostrarEtiqueta = false,
    ancho = '48%',
    alto,
    ladoEtiqueta = 'flex-start',
    ocuparEspacio = false,
    esFavorito,
    imagenCorazon = require('../assets/img/corazon.png'),
    onPressCaja,
    onPressEtiqueta,
    onPressCorazon,
}) {
    // CAMBIO: Selecciona automáticamente el corazón rojo si se pasa esFavorito={true}
    const fuenteCorazon =
        esFavorito !== undefined
            ? esFavorito
                ? require('../assets/img/corazonRojo.png')
                : require('../assets/img/corazon.png')
            : imagenCorazon;

    return (
        <View style={[styles.container, { width: ancho, height: alto }]}>

            {mostrarInformacion ? (
                <View>
                    {/* CAMBIO: El botón del corazón queda fuera del Pressable de la tarjeta para que no se bloquee el toque */}
                    <View style={styles.corazon}>
                        <Pressable
                            onPress={onPressCaja}
                            disabled={!onPressCaja}
                            style={{ flex: 1, paddingRight: 6 }}
                        >
                            <Text style={styles.texto}>{nombre}</Text>
                        </Pressable>

                        {onPressCorazon ? (
                            <Pressable
                                onPress={onPressCorazon}
                                hitSlop={10}
                                style={styles.btnCorazon}
                            >
                                <Image
                                    source={fuenteCorazon}
                                    style={styles.imgCorazon}
                                />
                            </Pressable>
                        ) : (
                            <Image
                                source={fuenteCorazon}
                                style={styles.imgCorazon}
                            />
                        )}
                    </View>

                    <Pressable onPress={onPressCaja} disabled={!onPressCaja}>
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
                </View>
            ) : (
                <Pressable
                    onPress={onPressCaja}
                    disabled={!onPressCaja}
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
                    <Pressable
                        onPress={onPressEtiqueta}
                        disabled={!onPressEtiqueta}
                        style={styles.tagRow}
                    >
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
        padding: 16,
        borderRadius: 20,
        marginBottom: 12,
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
        alignItems: 'flex-start',
    },
    btnCorazon: {
        padding: 2,
    },
    imgCorazon: {
        width: 25,
        height: 20,
        resizeMode: 'contain',
    },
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