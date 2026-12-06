import { StatusBar } from 'expo-status-bar';
import { useState, useCallback } from 'react';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { TituloTarjetaERG } from '../components/TituloTarjetaERG.js';
import { TarjetaMainERG } from '../components/TarjetaMainERG.js';
import { TarjetaCreditosERG } from '../components/TarjetaCreditosERG.js';
import BarraInferior from "../components/BarraInferior";
import { EncabezadoERG } from '../components/EncabezadoERG.js';
import { TarjetaResumenCreditosERG } from '../components/TarjetaResumenCreditosERG.js';
import { StyleSheet, View, ScrollView, Text } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router'; // CAMBIO: Se agregó useRouter
import { useSesion } from '../app/_layout';
import { obtenerResumenCreditos } from '../repositories/intercambioRepository';

export default function UsoCreditos() {
  const router = useRouter(); // CAMBIO: Navegación opcional al detalle del curso
  const { usuario } = useSesion();
  const [resumen, setResumen] = useState({
    disponibles: usuario?.creditos ?? 0,
    ganados: 0,
    gastados: 0,
    movimientos: [],
  });

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      if (!usuario?.id_usuario) return;
      obtenerResumenCreditos(usuario.id_usuario)
        .then((datos) => {
          if (activo) setResumen(datos);
        })
        .catch((err) => console.error('Error en UsoCreditos:', err));
      return () => {
        activo = false;
      };
    }, [usuario?.id_usuario])
  );

  const nombreUsuario = usuario ? `${usuario.nombre} ${usuario.apellido}`.trim() : 'Usuario';

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <TituloTarjetaERG texto="USO DE CRÉDITOS" />
          <TarjetaMainERG>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContenido}
              showsVerticalScrollIndicator={false}
            >
              <TarjetaCreditosERG
                disponibles={resumen.disponibles}
                ganados={resumen.ganados}
                gastados={resumen.gastados}
              />

              <View style={styles.historial}>
                <EncabezadoERG
                  texto="HISTORIAL DE INTERCAMBIO"
                  style={styles.tituloHistorial}
                  txt={styles.txtHistorial}
                />
                {resumen.movimientos.length === 0 ? (
                  <Text style={styles.vacio}>Sin movimientos de créditos registrados.</Text>
                ) : (
                  resumen.movimientos.map((mov) => {
                    const esIngreso = mov.tipo === 'ingreso';
                    return (
                      <TarjetaResumenCreditosERG
                        key={mov.id_credito}
                        etiquetaSuperior={`${esIngreso ? '+' : '-'} ${mov.cantidad} Créditos`}
                        // CAMBIO: Nombre del curso en la parte superior del recuadro
                        nombre={mov.nombre_servicio}
                        hrs={`${mov.duracion_horas} hrs`}
                        // CAMBIO: Calificación del curso junto a la estrella
                        calificacion={
                          mov.calificacion_promedio > 0
                            ? `${mov.calificacion_promedio} ★`
                            : 'Sin calif.'
                        }
                        creador={mov.creador || nombreUsuario}
                        // CAMBIO: Categoría del curso junto al ícono del tag
                        categoria={mov.nombre_categoria}
                        esFavorito={mov.es_favorito}
                        onPress={
                          mov.id_servicio
                            ? () =>
                                router.push({
                                  pathname: '/curso/[id]/contenido',
                                  params: { id: mov.id_servicio },
                                })
                            : undefined
                        }
                      />
                    );
                  })
                )}
              </View>
            </ScrollView>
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
  scroll: {
    flex: 1,
  },
  scrollContenido: {
    gap: 25,
    paddingBottom: 10,
  },
  historial: {
    backgroundColor: '#52796f',
    borderRadius: 15,
    padding: 12,
    gap: 15,
  },
  tituloHistorial: {
    flex: 0,
    alignItems: 'center',
    marginVertical: 8,
  },
  txtHistorial: {
    color: '#2f3e46',
    fontWeight: '700',
  },
  safe: {
    flex: 1,
    backgroundColor: "#84a98c",
    alignItems: 'center',
  },
  vacio: {
    textAlign: 'center',
    color: '#cad2c5',
    fontWeight: 'bold',
    paddingVertical: 12,
  },
});