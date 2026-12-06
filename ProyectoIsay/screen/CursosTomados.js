import { StatusBar } from 'expo-status-bar';
import { useState, useCallback } from 'react'; // CAMBIO: Hooks
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { TituloTarjetaERG } from '../components/TituloTarjetaERG.js';
import { TarjetaMainERG } from '../components/TarjetaMainERG.js';
import { TarjetaResumenCreditosERG } from '../components/TarjetaResumenCreditosERG.js';
import { StyleSheet, View, ScrollView, Text } from 'react-native'; // CAMBIO: Text
import BarraInferior from "../components/BarraInferior";
import { useRouter, useFocusEffect } from 'expo-router'; // CAMBIO: useFocusEffect
import { useSesion } from '../app/_layout'; // CAMBIO: Usuario activo
import { listarCursosTomados } from '../repositories/intercambioRepository'; // CAMBIO: Consulta SQLite

export default function CursosTomados() {
  const router = useRouter();
  const { usuario } = useSesion();
  const [cursos, setCursos] = useState([]);

  // CAMBIO: Carga los cursos solicitados o tomados por el usuario
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      if (!usuario?.id_usuario) return;
      listarCursosTomados(usuario.id_usuario)
        .then((lista) => {
          if (activo) setCursos(lista);
        })
        .catch((err) => console.error('Error en CursosTomados:', err));
      return () => {
        activo = false;
      };
    }, [usuario?.id_usuario])
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <TituloTarjetaERG texto="CURSOS TOMADOS" />
          <TarjetaMainERG>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContenido}
              showsVerticalScrollIndicator={false}
            >
              {cursos.length === 0 ? (
                <Text style={styles.vacio}>Aún no has solicitado ni tomado cursos.</Text>
              ) : (
                cursos.map((item) => (
                  <TarjetaResumenCreditosERG
                    key={item.id_solicitud}
                    etiquetaSuperior={`Estado: ${item.estado_solicitud.toUpperCase()}`}
                    nombre={item.nombre_servicio}
                    hrs={`${item.duracion_horas} hrs`}
                    calificacion={
                      item.calificacion_promedio > 0
                        ? `${item.calificacion_promedio} ★`
                        : 'Sin calif.'
                    }
                    creador={item.creador}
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
  safe: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    padding: 15,
    gap: 15,
  },
  scroll: {
    flex: 1,
  },
  scrollContenido: {
    gap: 15,
    paddingBottom: 10,
  },
  // CAMBIO: Estilo aviso vacío
  vacio: {
    textAlign: 'center',
    color: '#2f3e46',
    fontWeight: 'bold',
    marginTop: 20,
  },
});