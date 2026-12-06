import React, { useState, useEffect } from 'react'; // CAMBIO: Se agregó useEffect para inicializar SQLite al arrancar
import { View, Text, ScrollView, Pressable, SafeAreaView, StyleSheet } from 'react-native';
import { margenSuperior } from './components';
import { initDatabase } from './database/db'; // CAMBIO: Se importó initDatabase

import CategoriaScreen from './screen/CategoriaScreen';
import CursoDispScreen from './screen/CursoDispScreen';
import FavoritosScreen from './screen/FavoritosScreen';
import InicioScreen from './screen/InicioScreen';
import RegistroScreen from './screen/RegistroScreen';
import SesionScreen from './screen/SesionScreen';
import SolicitarCursoScreen from './screen/SolicitarCursoScreen';
import VerCurso from './screen/VerCurso';


import CursosImpartidos from './screen/CursosImpartidos';
import CursosTomados from './screen/CursosTomados';
import EstPersonales from './screen/EstPersonales';
import Perfil from './screen/Perfil';
import UsoCreditos from './screen/UsoCreditos';
//--------------------
import CursosImpartidosSolicitudes from './screen/CursosImpartidosSolicitudes';
import Solicitud from './screen/Solicitud';
import MenuAdministrador from './screen/MenuAdministrador';
import GestionarUsuario from './screen/GestionarUsuario';
import GestionarServicio from './screen/GestionarServicio';
import GestionarCategoria from './screen/GestionarCategoria';
import HistorialFavoritos from './screen/HistorialFavoritos';
import DashboardGeneral from './screen/DashboardGeneral';
import Reporte from './screen/Reporte';
import NuevosCursos from './screen/NuevosCursos';
import VerReportes from './screen/VerReportes';

const pantallas = [
    { nombre: 'Registro', componente: RegistroScreen },
    { nombre: 'Inicio de Sesión', componente: SesionScreen },
    { nombre: 'Inicio', componente: InicioScreen },
    { nombre: 'Categorías', componente: CategoriaScreen },
    { nombre: 'Cursos Disponibles', componente: CursoDispScreen },
    { nombre: 'Solicitar Curso', componente: SolicitarCursoScreen },
    { nombre: 'Ver Curso', componente: VerCurso },
    { nombre: 'Favoritos', componente: FavoritosScreen },
    //------------------
    { nombre: 'Perfil', componente: Perfil },
    { nombre: 'Estadísticas Personales', componente: EstPersonales },
    { nombre: 'Cursos Tomados', componente: CursosTomados },
    { nombre: 'Cursos Impartidos', componente: CursosImpartidos },
    { nombre: 'Uso de Créditos', componente: UsoCreditos },
    //------------------
    { nombre: 'Cursos Impartidos (Solicitudes)', componente: CursosImpartidosSolicitudes },
    { nombre: 'Solicitud', componente: Solicitud },
    { nombre: 'Menú de Administrador', componente: MenuAdministrador },
    { nombre: 'Gestionar Usuario', componente: GestionarUsuario },
    { nombre: 'Gestionar Servicio', componente: GestionarServicio },
    { nombre: 'Gestionar Categoría', componente: GestionarCategoria },
    { nombre: 'Historial y Favoritos', componente: HistorialFavoritos },
    { nombre: 'Dashboard General', componente: DashboardGeneral },
    { nombre: 'Reporte', componente: Reporte },
    { nombre: 'Nuevos Cursos', componente: NuevosCursos },
    { nombre: 'Ver Reportes', componente: VerReportes }
];

export default function App() {
    // CAMBIO: Inicia en 1 ('Inicio de Sesión') para que el login sea la primera pantalla al abrir
    const [actual, setActual] = useState(1);
    // CAMBIO: Estados para saber si SQLite está listo y guardar el usuario autenticado
    const [bdLista, setBdLista] = useState(false);
    const [usuarioActual, setUsuarioActual] = useState(null);

    // CAMBIO: Inicializa la base de datos SQLite al arrancar el programa
    useEffect(() => {
        let montado = true;
        async function prepararBD() {
            try {
                await initDatabase();
                if (montado) setBdLista(true);
            } catch (error) {
                console.error('Error al inicializar SQLite:', error);
            }
        }
        prepararBD();
        return () => {
            montado = false;
        };
    }, []);

    if (actual !== null) {
        const PantallaElegida = pantallas[actual].componente;

        // CAMBIO: Se pasan usuarioActual y navegación entre Login, Registro e Inicio
        const propsExtra = {
            usuario: usuarioActual,
            onGoToLogin: () => setActual(1),
            onGoToRegister: () => setActual(0),
            onRegisterSuccess: () => setActual(1),
            onLoginSuccess: (usuarioLogueado) => {
                setUsuarioActual(usuarioLogueado);
                setActual(2);
            },
        };

        return (
            <View style={estilos.contenedor}>
                <PantallaElegida {...propsExtra} />

                <SafeAreaView style={estilos.barraInferior}>
                    <Pressable
                        style={estilos.botonVolver}
                        onPress={() => setActual(null)}>
                        <Text style={estilos.textoVolver}>← Volver al menú</Text>
                    </Pressable>
                </SafeAreaView>
            </View>
        );
    }

    return (
        <SafeAreaView style={[estilos.contenedor, { paddingTop: margenSuperior }]}>
            <View style={{ flex: 1, paddingTop: 20, paddingHorizontal: 20 }}>
                <Text style={estilos.titulo}>Banco de Tiempo</Text>

                {/* CAMBIO: Indica el estado de SQLite o el usuario con sesión activa */}
                <Text style={estilos.subtitulo}>
                    {bdLista
                        ? usuarioActual
                            ? `Sesión: ${usuarioActual.nombre} (${usuarioActual.creditos} créditos)`
                            : 'BD SQLite lista — Elige la pantalla que quieres ver'
                        : 'Cargando base de datos...'}
                </Text>

                <ScrollView>
                    {pantallas.map((p, i) => (
                        <Pressable
                            key={p.nombre}
                            style={estilos.opcion}
                            onPress={() => setActual(i)}>
                            <Text style={estilos.numero}>{i + 1}</Text>
                            <Text style={estilos.textoOpcion}>{p.nombre}</Text>
                        </Pressable>
                    ))}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}

const estilos = StyleSheet.create({
    contenedor: {
        flex: 1,
        backgroundColor: '#cad2c5'
    },
    titulo: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2f3e46',
        textAlign: 'center'
    },
    subtitulo: {
        fontSize: 14,
        color: '#354f52',
        textAlign: 'center',
        marginBottom: 16
    },
    opcion: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#84a98c',
        borderRadius: 16,
        padding: 14,
        marginBottom: 10
    },
    numero: {
        backgroundColor: '#2f3e46',
        color: '#cad2c5',
        width: 28,
        height: 28,
        borderRadius: 14,
        textAlign: 'center',
        lineHeight: 28,
        fontWeight: 'bold',
        marginRight: 12
    },
    textoOpcion: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2f3e46'
    },
    barraInferior: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2f3e46',
        paddingVertical: 8,
        paddingHorizontal: 12
    },
    botonVolver: {
        backgroundColor: '#52796f',
        borderRadius: 14,
        paddingVertical: 6,
        paddingHorizontal: 20
    },
    textoVolver: {
        color: '#ffffff',
        fontWeight: 'bold'
    }
});