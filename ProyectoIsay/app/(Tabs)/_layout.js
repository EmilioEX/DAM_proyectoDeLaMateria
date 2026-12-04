import { Tabs, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { View, Text, Modal, Pressable, StyleSheet } from "react-native";

export default function TabsLayout() {
    const [mostrar, setMostrar] = useState(false);
    const router = useRouter();

    const navegarCerrar = (ruta) => {
        console.log("nvega a:", ruta);
        setMostrar(false);
        requestAnimationFrame(() => {
            router.push(ruta);
        });
    };

    return (
        <>
            <Tabs
                screenOptions={{
                    headerShown: false,
                    tabBarShowLabel: false,
                    tabBarActiveTintColor: "#cad2c5",
                    tabBarInactiveTintColor: "#84a98c",
                    tabBarStyle: styles.tabBar,
                    tabBarItemStyle: styles.tabBarItem,
                }}
            >
                <Tabs.Screen
                    name="inicio"
                    options={{
                        tabBarIcon: ({ color }) => (
                            <Ionicons
                                name="home"
                                size={28}
                                color={color}
                            />
                        ),
                    }}
                />

                <Tabs.Screen
                    name="modal"
                    options={{
                        tabBarIcon: ({ color }) => (
                            <Ionicons
                                name="add-circle-outline"
                                size={30}
                                color={color}
                            />
                        ),
                    }}
                    listeners={{
                        tabPress: (e) => {
                            e.preventDefault();
                            setMostrar((prev) => !prev);
                        },
                    }}
                />

                <Tabs.Screen
                    name="explorar"
                    options={{
                        tabBarItemStyle: { display: "none" },
                    }}
                />

                <Tabs.Screen
                    name="impartir"
                    options={{
                        tabBarItemStyle: { display: "none" },
                    }}
                />

                <Tabs.Screen
                    name="categorias"
                    options={{
                        tabBarItemStyle: { display: "none" },
                    }}
                />

                <Tabs.Screen
                    name="curso"
                    options={{
                        tabBarItemStyle: { display: "none" },
                    }}
                />

                <Tabs.Screen
                    name="cursosDisponibles"
                    options={{
                        tabBarItemStyle: { display: "none" },
                    }}
                />

                <Tabs.Screen
                    name="solicitarCurso"
                    options={{
                        tabBarItemStyle: { display: "none" },
                    }}
                />

                <Tabs.Screen
                    name="perfil"
                    options={{
                        tabBarItemStyle: { display: "none" },
                    }}
                />

                <Tabs.Screen
                    name="usoCreditos"
                    options={{
                        tabBarItemStyle: { display: "none" },
                    }}
                />
            </Tabs>


            <Modal
                visible={mostrar}
                transparent
                animationType="fade"
                onRequestClose={() => setMostrar(false)}
            >
                <View style={styles.contenedor}>

                    <Pressable
                        style={StyleSheet.absoluteFill}
                        onPress={() => setMostrar(false)}
                    />

                    <View style={styles.menu}>

                        <Pressable
                            style={styles.opcion}
                            onPress={() => {
                                setMostrar(false);
                                router.push('/(Tabs)/explorar');
                            }}
                        >
                            <Ionicons
                                name="compass-outline"
                                size={20}
                                color="#cad2c5"
                            />
                            <Text style={styles.texto}>Explorar</Text>
                        </Pressable>

                        <View style={styles.divisor} />

                        <Pressable
                            style={styles.opcion}
                            onPress={() => {
                                setMostrar(false);
                                router.push('/(Tabs)/impartir');
                            }}
                        >
                            <Ionicons
                                name="school-outline"
                                size={20}
                                color="#cad2c5"
                            />
                            <Text style={styles.texto}>Impartir</Text>
                        </Pressable>

                    </View>
                </View>
            </Modal>

        </>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: "#2f3e46",
        borderTopWidth: 0,
        height: 62,
        paddingBottom: 6,
        paddingTop: 6,
    },
    tabBarItem: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    contenedor: {
        flex: 1,
        justifyContent: "flex-end",
        alignItems: "flex-end",
        paddingBottom: 50,
        paddingRight: 28,
    },
    menu: {
        backgroundColor: "#354f52",
        borderRadius: 14,
        paddingVertical: 6,
        paddingHorizontal: 14,
        minWidth: 145,
        elevation: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        zIndex: 1,
    },
    opcion: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        gap: 10,
    },
    texto: {
        color: "#cad2c5",
        fontSize: 15,
        fontWeight: "600",
    },
    divisor: {
        height: 1,
        backgroundColor: "#52796f",
    },
});