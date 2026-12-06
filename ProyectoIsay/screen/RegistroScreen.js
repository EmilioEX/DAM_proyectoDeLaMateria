//SCREEN PARA EL REGSITRO

// CAMBIO: Se agregó Alert de react-native para confirmar registro o avisar errores
import { SafeAreaView, View, Text, StyleSheet, Alert } from "react-native";
import { useState } from "react";
import InputPersonalizado from "../components/InputPersonalizado";
import Boton from "../components/Boton";
import TextoLink from "../components/TextoLink";
// CAMBIO: Se importó registrarUsuario desde usuarioRepository
import { registrarUsuario } from "../repositories/usuarioRepository";

export default function RegistroScreen({ onRegisterSuccess, onGoToLogin }){

    const [correo, setCorreo] = useState('')
    const [nombre, setNombre ] = useState('')
    const [telefono, setTelefono] = useState('')
    const [password, setPassword ] = useState('')
    // CAMBIO: Estado para evitar registros dobles mientras guarda
    const [cargando, setCargando] = useState(false)

    // CAMBIO: Función para validar campos y guardar el nuevo usuario en SQLite
    async function manejarRegistro() {
        if (!correo.trim() || !nombre.trim() || !password.trim()) {
            Alert.alert('Campos incompletos', 'Completa correo, nombre completo y contraseña.');
            return;
        }

        try {
            setCargando(true);
            const nuevoId = await registrarUsuario({
                correo,
                nombreCompleto: nombre,
                telefono,
                contrasena: password,
            });

            Alert.alert('Registro exitoso', `Usuario guardado con ID: ${nuevoId}`, [
                {
                    text: 'Ir a Iniciar Sesión',
                    onPress: () => {
                        setCorreo('');
                        setNombre('');
                        setTelefono('');
                        setPassword('');
                        if (typeof onRegisterSuccess === 'function') {
                            onRegisterSuccess();
                        }
                    },
                },
            ]);
        } catch (error) {
            const mensaje = String(error?.message || error);
            if (mensaje.includes('UNIQUE')) {
                Alert.alert('Correo duplicado', 'Ese correo electrónico ya está registrado.');
            } else {
                Alert.alert('Error al registrar', mensaje);
            }
        } finally {
            setCargando(false);
        }
    }

    return(
        <SafeAreaView style = {styles.container}>
            <View style = {styles.vista}>
                <Text style = {styles.titulo}>REGISTRARSE</Text>
                <InputPersonalizado
                    texto = {'CORREO ELECTRONICO'}
                    relleno={'Correo electronico'}
                    valor= {correo}
                    funcion={setCorreo}
                />

                <InputPersonalizado
                    texto = {'NOMBRE COMPLETO'}
                    relleno={'Nombre completo'}
                    valor= {nombre}
                    funcion={setNombre}
                />

                <InputPersonalizado
                    texto = {'TELÉFONO'}
                    relleno={'Teléfono'}
                    valor= {telefono}
                    funcion={setTelefono}
                />

                <InputPersonalizado
                    texto = {'CONTRASEÑA'}
                    relleno={'Contraseña'}
                    valor= {password}
                    funcion={setPassword}
                />

                <Boton
                    // CAMBIO: Opacidad, texto y onPress conectados a manejarRegistro
                    style = {{marginTop: 40, opacity: cargando ? 0.6 : 1}}
                    textoBoton = {cargando ? 'GUARDANDO...' : 'REGISTRARSE'}
                    onPress={manejarRegistro}
                />
                <TextoLink
                    linkTexto = {'Iniciar Sesión'}
                    onPress={onGoToLogin}
                />
            </View>
        </SafeAreaView>
    );
}



const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#cad2c5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    vista:{
        backgroundColor: '#ffffff',
        padding: 30,
        borderRadius: 20,
        width: '90%',
        borderWidth: 1,
        borderColor: '#52796f'
    },
    titulo: {
        fontWeight: 'bold',
        fontSize: 28,
        marginBottom: 30,
        textAlign: 'center',
        color: '#2f3e46'
    },
});