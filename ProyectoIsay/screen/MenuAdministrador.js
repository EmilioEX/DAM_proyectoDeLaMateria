import React, { useState } from 'react'; // CAMBIO: Estado para los 3 buscadores
import { View } from 'react-native';
import { Pantalla, EncabezadoAdmin, Panel, Buscador, Boton } from '../components';
import { useRouter } from 'expo-router';
import { useSesion } from '../app/_layout'; // CAMBIO: Limpiar sesión al salir

export default function MenuAdministrador() {
    const router = useRouter();
    const { setUsuario } = useSesion();

    // CAMBIO: Estados para filtrar desde el menú principal
    const [busquedaUsuario, setBusquedaUsuario] = useState('');
    const [busquedaServicio, setBusquedaServicio] = useState('');
    const [busquedaCategoria, setBusquedaCategoria] = useState('');

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Menú de\nAdministrador'} />

            <Panel style={{ flex: 0, paddingVertical: 20 }}>

                <Buscador
                    titulo="Gestionar Usuario"
                    subtitulo="Buscar por nombre de usuario"
                    value={busquedaUsuario}
                    onChangeText={setBusquedaUsuario}
                    onBuscar={() =>
                        router.push({
                            pathname: '/admin/usuarios',
                            params: { q: busquedaUsuario },
                        })
                    }
                />

                <Buscador
                    titulo="Gestionar Curso - Servicio"
                    subtitulo="Buscar por nombre de curso"
                    value={busquedaServicio}
                    onChangeText={setBusquedaServicio}
                    onBuscar={() =>
                        router.push({
                            pathname: '/admin/servicios',
                            params: { q: busquedaServicio },
                        })
                    }
                />

                {/* CAMBIO: Se conectó el buscador de Categoría a /admin/gestionarCategoria */}
                <Buscador
                    titulo="Gestionar Categoría"
                    subtitulo="Buscar por nombre de la categoría"
                    value={busquedaCategoria}
                    onChangeText={setBusquedaCategoria}
                    onBuscar={() =>
                        router.push({
                            pathname: '/admin/gestionarCategoria',
                            params: { q: busquedaCategoria },
                        })
                    }
                />

                <View style={{
                    alignItems: 'center',
                    marginTop: 4
                }}>
                    <Boton
                        texto="VER NUEVOS CURSOS"
                        onPress={() => router.push('/admin/nuevosCursos')}
                        style={{
                            width: '75%',
                            marginBottom: 10
                        }}
                    />

                    <Boton
                        texto="VER REPORTES DE PROBLEMAS"
                        style={{ width: '75%', marginBottom: 10 }}
                        onPress={() => router.push('/admin/reportes')}
                    />

                    {/* CAMBIO: Acceso directo a Dashboard General y Cerrar Sesión */}
                    <Boton
                        texto="DASHBOARD GENERAL"
                        tipo="oscuro"
                        style={{ width: '75%', marginBottom: 10 }}
                        onPress={() => router.push('/admin/dashboard')}
                    />

                    <Boton
                        texto="CERRAR SESIÓN"
                        tipo="rechazar"
                        style={{ width: '75%' }}
                        onPress={() => {
                            setUsuario(null);
                            router.replace('/(auth)/inicioSesion');
                        }}
                    />
                </View>

            </Panel>
        </Pantalla>
    );
}