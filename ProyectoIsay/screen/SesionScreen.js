//Screen para el inicio de sesión

// CAMBIO: Se agregó Alert de react-native para avisos de validación y errores
import { SafeAreaView, View, Text, StyleSheet, Alert } from "react-native";
import { useState } from "react";
import InputPersonalizado from "../components/InputPersonalizado";
import Boton from "../components/Boton";
import TextoLink from "../components/TextoLink";
// CAMBIO: Se importó iniciarSesion desde usuarioRepository
import { iniciarSesion } from "../repositories/usuarioRepository";

export default function SesionScreen({onLoginSuccess, onGoToRegister}){

    const [correo, setCorreo] = useState('')
    const [password, setPassword ] = useState('')
    // CAMBIO: Estado para bloquear el botón mientras consulta la base de datos
    const [cargando, setCargando] = useState(false)

    // CAMBIO: Función para validar credenciales contra SQLite y pasar el usuario a App.js
    async function manejarLogin() {
        if (!correo.trim() || !password.trim()) {
            Alert.alert('Campos incompletos', 'Ingresa tu correo y contraseña.');
            return;
        }

        try {
            setCargando(true);
            const usuario = await iniciarSesion({
                correo,
                contrasena: password,
            });

            setPassword('');
            if (typeof onLoginSuccess === 'function') {
                onLoginSuccess(usuario);
            } else {
                Alert.alert('Bienvenido', `Sesión iniciada como ${usuario.nombre} ${usuario.apellido}`);
            }
        } catch (error) {
            const codigo = String(error?.message || error);
            if (codigo.includes('CORREO_NO_EXISTE') || codigo.includes('CONTRASENA_INCORRECTA')) {
                Alert.alert('Credenciales inválidas', 'Correo o contraseña incorrectos.');
            } else if (codigo.includes('CUENTA_INACTIVA')) {
                Alert.alert('Cuenta inactiva', 'Tu cuenta no se encuentra activa.');
            } else {
                Alert.alert('Error al iniciar sesión', codigo);
            }
        } finally {
            setCargando(false);
        }
    }

    return(
        <SafeAreaView style = {styles.container}>
            <View style = {styles.vista}>
                <Text style = {styles.titulo}>INICIO DE SESIÓN</Text>
                <InputPersonalizado
                    texto = {'CORREO ELECTRONICO'}
                    relleno={'Correo electronico'}
                    valor= {correo}
                    funcion={setCorreo}
                />

                <InputPersonalizado
                    texto = {'CONTRASEÑA'}
                    relleno={'Contraseña'}
                    valor= {password}
                    funcion={setPassword}
                />

                <Boton
                    // CAMBIO: Opacidad, texto y onPress conectados a manejarLogin
                    style = {{marginTop: 40, opacity: cargando ? 0.6 : 1}}
                    textoBoton = {cargando ? 'VERIFICANDO...' : 'INICIAR SESIÓN'}
                    onPress={manejarLogin}
                />
                <TextoLink
                    linkTexto = {'Registrarse'}
                    onPress={onGoToRegister}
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
        color: '#2f3e46',
    },
});