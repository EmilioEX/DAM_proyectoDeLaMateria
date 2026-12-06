//SCREEN PARA EL REGISTRO

import { SafeAreaView, View, Text, StyleSheet, Alert } from "react-native";
import { useState } from "react";
import InputPersonalizado from "../components/InputPersonalizado";
import Boton from "../components/Boton";
import TextoLink from "../components/TextoLink";
import { registrarUsuario } from "../repositories/usuarioRepository";

export default function RegistroScreen({ onRegisterSuccess, onGoToLogin }) {

    const [correo, setCorreo] = useState('');
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [password, setPassword] = useState('');
    const [cargando, setCargando] = useState(false);

    // CAMBIO: Filtros al escribir para bloquear números en nombre y letras en teléfono
    function manejarCambioNombre(texto) {
        const sinNumeros = texto.replace(/[0-9]/g, '');
        setNombre(sinNumeros);
    }

    function manejarCambioTelefono(texto) {
        const soloNumeros = texto.replace(/[^0-9]/g, '');
        setTelefono(soloNumeros);
    }

    async function manejarRegistro() {
        const correoLimpio = correo.trim();
        const nombreLimpio = nombre.trim();
        const telefonoLimpio = telefono.trim();
        const passwordLimpia = password.trim();

        if (!correoLimpio || !nombreLimpio || !passwordLimpia) {
            Alert.alert('Campos incompletos', 'Completa correo, nombre completo y contraseña.');
            return;
        }

        // 1. Validar estructura de correo electrónico (ej. usuario@dominio.com)
        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!regexCorreo.test(correoLimpio)) {
            Alert.alert('Correo inválido', 'Ingresa un correo electrónico válido (ej. usuario@upq.edu.mx).');
            return;
        }

        // 2. Validar que el nombre completo solo contenga letras y espacios (sin números ni símbolos)
        const regexNombre = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
        if (!regexNombre.test(nombreLimpio)) {
            Alert.alert('Nombre inválido', 'El nombre completo solo debe contener letras y espacios, sin números.');
            return;
        }

        // 3. Validar que el teléfono (si se ingresa) tenga únicamente 10 dígitos numéricos
        if (telefonoLimpio.length > 0 && !/^\d{10}$/.test(telefonoLimpio)) {
            Alert.alert('Teléfono inválido', 'El teléfono debe contener únicamente 10 dígitos numéricos.');
            return;
        }

        // 4. Validar que la contraseña permita y combine letras y números (mínimo 6 caracteres)
        const tieneLetra = /[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(passwordLimpia);
        const tieneNumero = /\d/.test(passwordLimpia);
        if (passwordLimpia.length < 6 || !tieneLetra || !tieneNumero) {
            Alert.alert(
                'Contraseña inválida',
                'La contraseña debe tener al menos 6 caracteres e incluir tanto letras como números.'
            );
            return;
        }

        try {
            setCargando(true);
            await registrarUsuario({
                correo: correoLimpio,
                nombreCompleto: nombreLimpio,
                telefono: telefonoLimpio,
                contrasena: passwordLimpia,
            });

            Alert.alert(
                'Registro exitoso',
                'Tu cuenta fue creada y recibiste 8 créditos de regalo.',
                [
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
                ]
            );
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

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.vista}>
                <Text style={styles.titulo}>REGISTRARSE</Text>
                <InputPersonalizado
                    texto={'CORREO ELECTRONICO'}
                    relleno={'Correo electronico'}
                    valor={correo}
                    funcion={setCorreo}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <InputPersonalizado
                    texto={'NOMBRE COMPLETO'}
                    relleno={'Nombre completo'}
                    valor={nombre}
                    funcion={manejarCambioNombre}
                    autoCapitalize="words"
                />

                <InputPersonalizado
                    texto={'TELÉFONO'}
                    relleno={'Teléfono (10 dígitos)'}
                    valor={telefono}
                    funcion={manejarCambioTelefono}
                    keyboardType="number-pad"
                    maxLength={10}
                />

                <InputPersonalizado
                    texto={'CONTRASEÑA'}
                    relleno={'Contraseña (letras y números)'}
                    valor={password}
                    funcion={setPassword}
                    autoCapitalize="none"
                />

                <Boton
                    style={{ marginTop: 40, opacity: cargando ? 0.6 : 1 }}
                    textoBoton={cargando ? 'GUARDANDO...' : 'REGISTRARSE'}
                    onPress={manejarRegistro}
                />
                <TextoLink
                    linkTexto={'Iniciar Sesión'}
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
    vista: {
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