import { useRouter, Redirect  } from 'expo-router';
import SesionScreen from '../../screen/SesionScreen';

export default function InicioSesion() {
    const router = useRouter();

    return (
        <SesionScreen
            onLoginSuccess={() => router.replace('/(Tabs)/inicio')}
            onGoToRegister={() => router.push('/registro')}
        />
    );
}