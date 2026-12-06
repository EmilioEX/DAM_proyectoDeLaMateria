import { useRouter } from 'expo-router';
import RegistroScreen from '../../screen/RegistroScreen';

export default function RegistroRoute() {
    const router = useRouter();

    return (
        <RegistroScreen
            // CAMBIO: Redirige a '/(auth)/inicioSesion' al completar el registro
            onRegisterSuccess={() => router.replace('/(auth)/inicioSesion')}
            onGoToLogin={() => router.back()}
        />
    );
}