import React from 'react';
import { View } from 'react-native';
import { Pantalla, EncabezadoAdmin, Panel, Buscador, Boton } from '../components';
import { useRouter } from 'expo-router';

export default function MenuAdministrador() {
    const router = useRouter();

    return (
        <Pantalla>
            <EncabezadoAdmin titulo={'Menú de\nAdministrador'} />

            <Panel style={{ flex: 0, paddingVertical: 20 }}>

                <Buscador
                    titulo="Gestionar Usuario"
                    subtitulo="Buscar por nombre de usuario"
                    onBuscar={() => router.push('/admin/usuarios')}
                />

                <Buscador
                    titulo="Gestionar Curso - Servicio"
                    subtitulo="Buscar por nombre de curso"
                    onBuscar={() => router.push('/admin/servicios')}
                />
                <Buscador
                    titulo="Gestionar Categoría"
                    subtitulo="Buscar por nombre de la categoría"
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
                        style={{ width: '75%' }}
                        onPress={() => router.push('/admin/reportes')}
                    />
                </View>

            </Panel>
        </Pantalla>
    );
}