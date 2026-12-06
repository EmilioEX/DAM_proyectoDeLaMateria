import { StatusBar } from 'expo-status-bar';
import { useState, useCallback } from 'react'; // CAMBIO: Hooks
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { TituloTarjetaERG } from '../components/TituloTarjetaERG.js';
import { TarjetaMainERG } from '../components/TarjetaMainERG.js';
import { PestERG } from '../components/PestERG.js';
import { BubbleTextERG } from '../components/BubbleTextERG.js';
import { TarjetaCrsImpartidosERG } from '../components/TarjetaCrsImpartidosERG.js';
import { StyleSheet, View, ScrollView, Text } from 'react-native'; // CAMBIO: Text para aviso vacío
import BarraInferior from "../components/BarraInferior";
import { useRouter, useFocusEffect } from 'expo-router'; // CAMBIO: useFocusEffect
import { useSesion } from '../app/_layout'; // CAMBIO: Usuario activo
import { listarCursosImpartidos } from '../repositories/intercambioRepository'; // CAMBIO: Consulta SQLite

export default function CursosImpartidos() {
  const router = useRouter();
  const { usuario } = useSesion();
  const [cursos, setCursos] = useState([]);

  // CAMBIO: Carga los cursos creados por el usuario en sesión
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      if (!usuario?.id_usuario) return;
      listarCursosImpartidos(usuario.id_usuario)
        .then((lista) => {
          if (activo) setCursos(lista);
        })
        .catch((err) => console.error('Error en CursosImpartidos:', err));
      return () => {
        activo = false;
      };
    }, [usuario?.id_usuario])
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <TituloTarjetaERG texto="CURSOS IMPARTIDOS" />
          <TarjetaMainERG>
            <View style={styles.encabezado}>
              <PestERG onPressDer={() => router.replace('/perfil/cursosImpartidos/solicitudes')} />
              <View style={styles.boxBubble}>
                {/* CAMBIO: Muestra el conteo real de cursos impartidos */}
                <BubbleTextERG texto={`${cursos.length} Cursos`} />
              </View>
            </View>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContenido}
              showsVerticalScrollIndicator={false}
            >
              {cursos.length === 0 ? (
                <Text style={styles.vacio}>Aún no has publicado cursos.</Text>
              ) : (
                cursos.map((item) => (
                  <TarjetaCrsImpartidosERG
                    key={item.id_servicio}
                    nombre={item.nombre_servicio}
                    hrs={`${item.duracion_horas} hrs`}
                    calificacion={
                      item.calificacion_promedio > 0
                        ? `${item.calificacion_promedio} ★`
                        : 'Sin calif.'
                    }
                    categoria={item.nombre_categoria}
                    onPress={() =>
                      router.push({
                        pathname: '/curso/[id]/contenido',
                        params: { id: item.id_servicio },
                      })
                    }
                  />
                ))
              )}
            </ScrollView>
          </TarjetaMainERG>
          <StatusBar style="auto" />
        </View>
        {/*<BarraInferior></BarraInferior>*/}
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
  encabezado: {
    gap: 12,
    marginBottom: 12,
  },
  boxBubble: {
    alignSelf: 'flex-start',
  },
  scroll: {
    flex: 1,
  },
  scrollContenido: {
    gap: 15,
    paddingBottom: 10,
  },
  safe: {
    flex: 1,
    backgroundColor: "#84a98c",
    alignItems: 'center',
  },
  // CAMBIO: Estilo aviso vacío
  vacio: {
    textAlign: 'center',
    color: '#2f3e46',
    fontWeight: 'bold',
    marginTop: 20,
  },
});