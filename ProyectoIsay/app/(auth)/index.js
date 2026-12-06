import { Redirect } from 'expo-router';

export default function Index() {
    //return <Redirect href="/admin" />;
    // CAMBIO: Se usa la ruta explícita '/(auth)/inicioSesion' dentro del grupo de autenticación
    return <Redirect href="/(auth)/inicioSesion" />;
}