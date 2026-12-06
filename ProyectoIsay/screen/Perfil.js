import { StatusBar } from 'expo-status-bar';
import { useState, useCallback } from 'react'; // CAMBIO: Hooks para estado y recarga
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { TimeERG } from '../components/TimeERG.js';
import BarraInferior from "../components/BarraInferior";
import { TituloTarjetaERG } from '../components/TituloTarjetaERG.js';
import { TarjetaMainERG } from '../components/TarjetaMainERG.js';
import { TarjetaPerfilERG } from '../components/TarjetaPerfilERG.js';
import { TarjetaMenuUsuarioERG } from '../components/TarjetaMenuUsuarioERG.js';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router'; // CAMBIO: useFocusEffect
import { useSesion } from '../app/_layout'; // CAMBIO: Usuario en sesión activa
import { obtenerEstadisticasPersonales } from '../repositories/intercambioRepository'; // CAMBIO: Calificación promedio

export default function Perfil() {
  const router = useRouter();
  // CAMBIO: Obtiene usuario y setUsuario del contexto global
  const { usuario, setUsuario } = useSesion();
  const [calificacion, setCalificacion] = useState('Sin calif.');

  // CAMBIO: Consulta la calificación promedio del usuario como instructor
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      if (!usuario?.id_usuario) return;
      obtenerEstadisticasPersonales(usuario.id_usuario)
        .then((stats) => {
          if (!activo) return;
          setCalificacion(stats.promedio > 0 ? `${stats.promedio} ★` : 'Sin calif.');
        })
        .catch((err) => console.error('Error al cargar perfil:', err));
      return () => {
        activo = false;
      };
    }, [usuario?.id_usuario])
  );

  // CAMBIO: Limpia la sesión global y regresa al login
  function manejarCerrarSesion() {
    setUsuario(null);
    router.replace('/(auth)/inicioSesion');
  }

  const nombreCompleto = usuario
    ? `${usuario.nombre} ${usuario.apellido}`.trim()
    : 'Usuario';

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <TimeERG />
          <TituloTarjetaERG texto="PERFIL" />
          <TarjetaMainERG>
            <View style={styles.contenido}>
              <View style={styles.tarjetas}>
                {/* CAMBIO: Pasa los datos reales del usuario logueado */}
                <TarjetaPerfilERG
                  nombre={nombreCompleto}
                  calificacion={calificacion}
                  correo={usuario?.correo || 'Sin correo'}
                  telefono={usuario?.telefono || 'Sin teléfono'}
                />
                <TarjetaMenuUsuarioERG />
              </View>
              <Pressable onPress={manejarCerrarSesion}>
                <Text style={styles.cerrar}>Cerrar Sesión</Text>
              </Pressable>
            </View>
          </TarjetaMainERG>
          <StatusBar style="auto" />
        </View>
        {/*<BarraInferior />*/}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    padding: 15,
    gap: 15,
  },
  contenido: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  tarjetas: {
    gap: 40,
  },
  cerrar: {
    fontWeight: '700',
    textDecorationLine: 'underline',
    marginTop: 20,
    color: "#354f52",
  },
  safe: {
    flex: 1,
    backgroundColor: "#84a98c",
    alignItems: 'center',
  },
});