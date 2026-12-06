import { StatusBar } from 'expo-status-bar';
import { useState, useCallback } from 'react'; // CAMBIO: Estados interactivos para todos los filtros
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { TituloTarjetaERG } from '../components/TituloTarjetaERG.js';
import { TarjetaMainERG } from '../components/TarjetaMainERG.js';
import { EncabezadoERG } from '../components/EncabezadoERG.js';
import { TextoERG } from '../components/TextoERG.js';
import { BubbleTextERG } from '../components/BubbleTextERG.js';
import { BtnERG } from '../components/BtnERG.js';
import { StyleSheet, View, ScrollView, Text } from 'react-native'; // CAMBIO: Text para el resultado
import { Boton } from '../components';
import { useFocusEffect } from 'expo-router'; // CAMBIO: Carga categorías reales
import { listarCategoriasAdmin, generarReportePersonalizado } from '../repositories/adminRepository'; // CAMBIO: SQLite

const OPCIONES_PERIODO = ['Último mes', '3 meses', 'Este año', 'Todo el historial'];
const OPCIONES_ACTIVIDAD = ['Cursos tomados', 'Cursos impartidos', 'Ambos'];
const OPCIONES_SOLICITUDES = ['Aceptadas', 'Rechazadas', 'Pendientes'];
const OPCIONES_METRICAS = [
  'Horas invertidas por categoría',
  'Créditos ganados, gastados y saldo',
  'Cursos realizados y creados',
  'Calificación promedio',
  'Flujo de usuarios (altas, bajas y activos)',
  'Favoritos',
];
const OPCIONES_DETALLE = ['Resumido', 'Detallado'];
const OPCIONES_AGRUPAR = ['Mes', 'Categoría', 'Sin agrupar'];

export default function Reporte() {
  // CAMBIO: Estados seleccionados por el administrador
  const [periodoSel, setPeriodoSel] = useState('Último mes');
  const [actividadSel, setActividadSel] = useState('Ambos');
  const [solicitudesSel, setSolicitudesSel] = useState(['Aceptadas', 'Rechazadas', 'Pendientes']);
  const [categoriasLista, setCategoriasLista] = useState(['Todas']);
  const [categoriaSel, setCategoriaSel] = useState('Todas');
  const [metricasSel, setMetricasSel] = useState([
    'Horas invertidas por categoría',
    'Créditos ganados, gastados y saldo',
    'Cursos realizados y creados',
    'Calificación promedio',
    'Flujo de usuarios (altas, bajas y activos)',
  ]);
  const [detalleSel, setDetalleSel] = useState('Resumido');
  const [agruparSel, setAgruparSel] = useState('Mes');
  const [resultado, setResultado] = useState(null);

  // CAMBIO: Carga las categorías reales desde SQLite para filtrar el reporte
  useFocusEffect(
    useCallback(() => {
      let activo = true;
      listarCategoriasAdmin('')
        .then((cats) => {
          if (!activo) return;
          const nombres = cats.map((c) => c.nombre_categoria);
          setCategoriasLista(['Todas', ...nombres]);
        })
        .catch((err) => console.error('Error al cargar categorías en Reporte:', err));
      return () => {
        activo = false;
      };
    }, [])
  );

  // CAMBIO: Alterna opciones de selección múltiple (estados de solicitud y métricas)
  function toggleMulti(listaActual, setLista, valor) {
    if (listaActual.includes(valor)) {
      if (listaActual.length === 1) return; // Mantiene al menos una opción activa
      setLista(listaActual.filter((item) => item !== valor));
    } else {
      setLista([...listaActual, valor]);
    }
  }

  // CAMBIO: Ejecuta la consulta agregada en SQLite y muestra el resultado en pantalla
  async function manejarGenerar() {
    try {
      const datos = await generarReportePersonalizado({
        categoria: categoriaSel,
        estadosSolicitud: solicitudesSel,
      });
      setResultado(datos);
    } catch (error) {
      console.error('Error al generar reporte:', error);
    }
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <TituloTarjetaERG texto="Personalizar Reporte" />
          <TarjetaMainERG>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContenido}
              showsVerticalScrollIndicator={false}
            >

              <View style={styles.seccion}>
                <EncabezadoERG texto="Periodo del reporte" style={styles.titulo} txt={styles.txtTitulo} />
                <View style={styles.fila}>
                  {OPCIONES_PERIODO.map((texto) => {
                    const activa = periodoSel === texto;
                    return (
                      <BtnERG
                        key={texto}
                        texto={texto}
                        onPress={() => setPeriodoSel(texto)}
                        btn={activa ? styles.btnActivo : styles.btn}
                        txt={activa ? styles.txtActivo : styles.txt}
                      />
                    );
                  })}
                </View>
                <View style={styles.elemento}>
                  <View style={styles.etiqueta}>
                    <BubbleTextERG texto="Periodo activo" />
                  </View>
                  <View style={styles.valor}>
                    <BubbleTextERG texto={periodoSel} />
                  </View>
                </View>
              </View>

              <View style={styles.seccion}>
                <EncabezadoERG texto="Tipo de actividad" style={styles.titulo} txt={styles.txtTitulo} />
                <View style={styles.fila}>
                  {OPCIONES_ACTIVIDAD.map((texto) => {
                    const activa = actividadSel === texto;
                    return (
                      <BtnERG
                        key={texto}
                        texto={texto}
                        onPress={() => setActividadSel(texto)}
                        btn={activa ? styles.btnActivo : styles.btn}
                        txt={activa ? styles.txtActivo : styles.txt}
                      />
                    );
                  })}
                </View>
                <TextoERG texto="Estado de las solicitudes" style={styles.subtitulo} />
                <View style={styles.fila}>
                  {OPCIONES_SOLICITUDES.map((texto) => {
                    const activa = solicitudesSel.includes(texto);
                    return (
                      <BtnERG
                        key={texto}
                        texto={texto}
                        onPress={() => toggleMulti(solicitudesSel, setSolicitudesSel, texto)}
                        btn={activa ? styles.btnActivo : styles.btn}
                        txt={activa ? styles.txtActivo : styles.txt}
                      />
                    );
                  })}
                </View>
              </View>

              <View style={styles.seccion}>
                <EncabezadoERG texto="Categorías" style={styles.titulo} txt={styles.txtTitulo} />
                <View style={styles.fila}>
                  {categoriasLista.map((texto) => {
                    const activa = categoriaSel === texto;
                    return (
                      <BtnERG
                        key={texto}
                        texto={texto}
                        onPress={() => setCategoriaSel(texto)}
                        btn={activa ? styles.btnActivo : styles.btn}
                        txt={activa ? styles.txtActivo : styles.txt}
                      />
                    );
                  })}
                </View>
              </View>

              <View style={styles.seccion}>
                <EncabezadoERG texto="Métricas a incluir" style={styles.titulo} txt={styles.txtTitulo} />
                <View style={styles.columna}>
                  {OPCIONES_METRICAS.map((texto) => {
                    const activa = metricasSel.includes(texto);
                    return (
                      <BtnERG
                        key={texto}
                        texto={texto}
                        onPress={() => toggleMulti(metricasSel, setMetricasSel, texto)}
                        btn={activa ? styles.btnActivo : styles.btn}
                        txt={activa ? styles.txtActivo : styles.txt}
                      />
                    );
                  })}
                </View>
              </View>

              <View style={styles.seccion}>
                <EncabezadoERG texto="Nivel de detalle" style={styles.titulo} txt={styles.txtTitulo} />
                <View style={styles.fila}>
                  {OPCIONES_DETALLE.map((texto) => {
                    const activa = detalleSel === texto;
                    return (
                      <BtnERG
                        key={texto}
                        texto={texto}
                        onPress={() => setDetalleSel(texto)}
                        btn={activa ? styles.btnActivo : styles.btn}
                        txt={activa ? styles.txtActivo : styles.txt}
                      />
                    );
                  })}
                </View>
                <TextoERG
                  texto="Resumido: totales y gráficas. Detallado: además, la lista de cada curso con fecha, horas y calificación."
                  style={styles.nota}
                />
              </View>

              <View style={styles.seccion}>
                <EncabezadoERG texto="Opciones avanzadas" style={styles.titulo} txt={styles.txtTitulo} />
                <TextoERG texto="Agrupar datos por" style={styles.subtitulo} />
                <View style={styles.fila}>
                  {OPCIONES_AGRUPAR.map((texto) => {
                    const activa = agruparSel === texto;
                    return (
                      <BtnERG
                        key={texto}
                        texto={texto}
                        onPress={() => setAgruparSel(texto)}
                        btn={activa ? styles.btnActivo : styles.btn}
                        txt={activa ? styles.txtActivo : styles.txt}
                      />
                    );
                  })}
                </View>
              </View>

              <View style={{ flexDirection: 'row' }}>
                <Boton
                  texto="Generar Reporte"
                  tipo="aceptar"
                  onPress={manejarGenerar}
                  style={{ flex: 1, marginRight: 8 }}
                />
              </View>

              {/* CAMBIO: Bloque de resultados generados desde SQLite */}
              {resultado && (
                <View style={styles.resultadoBox}>
                  <Text style={styles.resultadoTitulo}>
                    {`REPORTE GENERADO (${categoriaSel.toUpperCase()} • ${detalleSel.toUpperCase()})`}
                  </Text>
                  <Text style={styles.resultadoLinea}>
                    {`• Solicitudes encontradas: ${resultado.totalSolicitudes}`}
                  </Text>
                  <Text style={styles.resultadoLinea}>
                    {`• Horas totales acumuladas: ${resultado.totalHoras} hrs`}
                  </Text>
                  <Text style={styles.resultadoLinea}>
                    {`• Créditos ganados / gastados: +${resultado.creditosGanados} / -${resultado.creditosGastados}`}
                  </Text>
                  <Text style={styles.resultadoLinea}>
                    {`• Calificación promedio global: ${resultado.promedioCalificacion} ★`}
                  </Text>
                  <Text style={styles.resultadoLinea}>
                    {`• Usuarios activos / baja: ${resultado.usuariosActivos} / ${resultado.usuariosInactivos}`}
                  </Text>

                  {detalleSel === 'Detallado' && (
                    <View style={{ marginTop: 10, gap: 6 }}>
                      <Text style={[styles.resultadoLinea, { fontWeight: 'bold' }]}>
                        Detalle de movimientos:
                      </Text>
                      {resultado.detalleCursos.length === 0 ? (
                        <Text style={styles.resultadoLinea}>Sin registros con estos filtros.</Text>
                      ) : (
                        resultado.detalleCursos.map((det) => (
                          <Text key={det.id_solicitud} style={styles.resultadoLinea}>
                            {`- ${det.nombre_servicio} (${det.nombre_categoria}) • ${det.duracion_horas}h • ${det.estado.toUpperCase()} (${det.solicitante})`}
                          </Text>
                        ))
                      )}
                    </View>
                  )}
                </View>
              )}

            </ScrollView>
          </TarjetaMainERG>
          <StatusBar style="auto" />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#84a98c",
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
    gap: 20,
    paddingBottom: 10,
  },
  seccion: {
    backgroundColor: '#52796f',
    borderRadius: 15,
    padding: 12,
    gap: 10,
  },
  titulo: {
    flex: 0,
    alignItems: 'center',
  },
  txtTitulo: {
    fontSize: 20,
    fontWeight: '700',
  },
  subtitulo: {
    fontSize: 16,
    color: '#2f3e46',
  },
  nota: {
    fontSize: 12,
    fontWeight: '500',
    color: '#cad2c5',
  },
  fila: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  columna: {
    flexDirection: 'column',
    gap: 8,
  },
  elemento: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  etiqueta: {
    flex: 2,
  },
  valor: {
    flex: 1,
  },
  btn: {
    paddingHorizontal: 14,
  },
  btnActivo: {
    paddingHorizontal: 14,
    backgroundColor: '#354f52',
  },
  txt: {
    fontSize: 14,
  },
  txtActivo: {
    fontSize: 14,
    color: '#cad2c5',
  },
  btnGenerar: {
    alignSelf: 'center',
    paddingHorizontal: 40,
    backgroundColor: '#354f52',
  },
  // CAMBIO: Estilos del resumen generado en SQLite
  resultadoBox: {
    backgroundColor: '#cad2c5',
    borderRadius: 15,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#2f3e46',
    gap: 4,
  },
  resultadoTitulo: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#2f3e46',
    marginBottom: 4,
  },
  resultadoLinea: {
    fontSize: 13,
    color: '#2f3e46',
  },
});