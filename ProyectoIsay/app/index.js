// CAMBIO: Archivo nuevo en app/index.js para forzar que la ruta raíz '/' abra directo en el Login
import { Redirect } from 'expo-router';

export default function RootIndex() {
    return <Redirect href="/(auth)/inicioSesion" />;
}