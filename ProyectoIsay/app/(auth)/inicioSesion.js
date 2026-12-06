import { useRouter } from 'expo-router';
import SesionScreen from '../../screen/SesionScreen';
import { useSesion } from '../_layout';
import { setUsuarioActual } from '../../repositories/sesionState'; // CAMBIO: Referencia sin ciclo de importación

export default function InicioSesion() {
    const router = useRouter();
    const { setUsuario } = useSesion();

    return (
        <SesionScreen
            onLoginSuccess={(usuarioLogueado) => {
                setUsuario(usuarioLogueado);
                setUsuarioActual(usuarioLogueado); // CAMBIO: Guarda usuario para componentes globales
                if (usuarioLogueado?.id_rol === 1) {
                    router.replace('/admin');
                } else {
                    router.replace('/(Tabs)/inicio');
                }
            }}
            onGoToRegister={() => router.push('/(auth)/registro')}
        />
    );
}