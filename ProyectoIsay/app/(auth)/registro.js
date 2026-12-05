import { useRouter } from 'expo-router';
import RegistroScreen from '../../screen/RegistroScreen';

export default function RegistroRoute() {
    const router = useRouter();

    return (
        <RegistroScreen
            onRegisterSuccess={() => router.replace('/inicioSesion')}
            onGoToLogin={() => router.back()}
        />
    );
}