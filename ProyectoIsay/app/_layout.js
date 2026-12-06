import { useEffect, useState, createContext, useContext } from 'react'; // CAMBIO: Hooks para sesión global e inicialización de SQLite
import { Stack } from 'expo-router';
import { initDatabase } from '../database/db'; // CAMBIO: Inicializa las 11 tablas, el trigger y datos semilla

// CAMBIO: Contexto para compartir el usuario con sesión activa entre rutas de expo-router
const SesionContext = createContext({
    usuario: null,
    setUsuario: () => {},
});

export function useSesion() {
    return useContext(SesionContext);
}

export default function RootLayout() {
    // CAMBIO: Estado global del usuario autenticado
    const [usuario, setUsuario] = useState(null);

    // CAMBIO: Ejecuta initDatabase() una sola vez al abrir la aplicación
    useEffect(() => {
        initDatabase().catch((error) => {
            console.error('Error al inicializar SQLite:', error);
        });
    }, []);

    return (
        // CAMBIO: Envuelve el Stack con SesionContext y fija '(auth)' como ruta inicial
        <SesionContext.Provider value={{ usuario, setUsuario }}>
            <Stack initialRouteName="(auth)" screenOptions={{ headerShown: false, animation: 'fade' }}>
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(Tabs)" />
                <Stack.Screen name="admin" />
            </Stack>
        </SesionContext.Provider>
    );
}