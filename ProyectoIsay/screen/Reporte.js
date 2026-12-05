import {StatusBar} from 'expo-status-bar';
import {SafeAreaView, SafeAreaProvider} from 'react-native-safe-area-context';
import {TituloTarjetaERG} from '../components/TituloTarjetaERG.js';
import {TarjetaMainERG} from '../components/TarjetaMainERG.js';
import {EncabezadoERG} from '../components/EncabezadoERG.js';
import {TextoERG} from '../components/TextoERG.js';
import {BubbleTextERG} from '../components/BubbleTextERG.js';
import {BtnERG} from '../components/BtnERG.js';
import {StyleSheet, View, ScrollView} from 'react-native';
import {Boton} from '../components';

//Datos de ejemplo de las opciones (activa = aparece seleccionada)
const atajos=[
  {texto:'Último mes', activa:true},
  {texto:'3 meses'},
  {texto:'Este año'},
  {texto:'Todo el historial'},
];
const actividad=[
  {texto:'Cursos tomados'},
  {texto:'Cursos impartidos'},
  {texto:'Ambos', activa:true},
];
const solicitudes=[
  {texto:'Aceptadas', activa:true},
  {texto:'Rechazadas', activa:true},
  {texto:'Pendientes'},
];
const categorias=[
  {texto:'Todas', activa:true},
  {texto:'Programación'},
  {texto:'Finanzas'},
  {texto:'Electrónica'},
];
const metricas=[
  {texto:'Horas invertidas por categoría', activa:true},
  {texto:'Créditos ganados, gastados y saldo', activa:true},
  {texto:'Cursos realizados y creados', activa:true},
  {texto:'Calificación promedio', activa:true},
  {texto:'Flujo de usuarios (altas, bajas y activos)', activa:true},
  {texto:'Favoritos'},
];
const detalle=[
  {texto:'Resumido', activa:true},
  {texto:'Detallado'},
];
const agrupar=[
  {texto:'Mes', activa:true},
  {texto:'Categoría'},
  {texto:'Sin agrupar'},
];

export default function Reporte(){
  return(
        <SafeAreaProvider><SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <TituloTarjetaERG texto="Personalizar Reporte"/>
        <TarjetaMainERG>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContenido}
            showsVerticalScrollIndicator={false}
          >

            <View style={styles.seccion}>
              <EncabezadoERG texto="Periodo del reporte" style={styles.titulo} txt={styles.txtTitulo}/>
              <View style={styles.fila}>
                {atajos.map((o)=>(
                  <BtnERG key={o.texto} texto={o.texto} btn={o.activa?styles.btnActivo:styles.btn} txt={o.activa?styles.txtActivo:styles.txt}/>
                ))}
              </View>
              <View style={styles.elemento}>
                <View style={styles.etiqueta}>
                  <BubbleTextERG texto="Desde"/>
                </View>
                <View style={styles.valor}>
                  <BubbleTextERG texto="DD/MM/AA"/>
                </View>
              </View>
              <View style={styles.elemento}>
                <View style={styles.etiqueta}>
                  <BubbleTextERG texto="Hasta"/>
                </View>
                <View style={styles.valor}>
                  <BubbleTextERG texto="DD/MM/AA"/>
                </View>
              </View>
            </View>

            <View style={styles.seccion}>
              <EncabezadoERG texto="Tipo de actividad" style={styles.titulo} txt={styles.txtTitulo}/>
              <View style={styles.fila}>
                {actividad.map((o)=>(
                  <BtnERG key={o.texto} texto={o.texto} btn={o.activa?styles.btnActivo:styles.btn} txt={o.activa?styles.txtActivo:styles.txt}/>
                ))}
              </View>
              <TextoERG texto="Estado de las solicitudes" style={styles.subtitulo}/>
              <View style={styles.fila}>
                {solicitudes.map((o)=>(
                  <BtnERG key={o.texto} texto={o.texto} btn={o.activa?styles.btnActivo:styles.btn} txt={o.activa?styles.txtActivo:styles.txt}/>
                ))}
              </View>
            </View>

            <View style={styles.seccion}>
              <EncabezadoERG texto="Categorías" style={styles.titulo} txt={styles.txtTitulo}/>
              <View style={styles.fila}>
                {categorias.map((o)=>(
                  <BtnERG key={o.texto} texto={o.texto} btn={o.activa?styles.btnActivo:styles.btn} txt={o.activa?styles.txtActivo:styles.txt}/>
                ))}
              </View>
            </View>

            <View style={styles.seccion}>
              <EncabezadoERG texto="Métricas a incluir" style={styles.titulo} txt={styles.txtTitulo}/>
              <View style={styles.columna}>
                {metricas.map((o)=>(
                  <BtnERG key={o.texto} texto={o.texto} btn={o.activa?styles.btnActivo:styles.btn} txt={o.activa?styles.txtActivo:styles.txt}/>
                ))}
              </View>
            </View>

            <View style={styles.seccion}>
              <EncabezadoERG texto="Nivel de detalle" style={styles.titulo} txt={styles.txtTitulo}/>
              <View style={styles.fila}>
                {detalle.map((o)=>(
                  <BtnERG key={o.texto} texto={o.texto} btn={o.activa?styles.btnActivo:styles.btn} txt={o.activa?styles.txtActivo:styles.txt}/>
                ))}
              </View>
              <TextoERG texto="Resumido: totales y gráficas. Detallado: además, la lista de cada curso con fecha, horas y calificación." style={styles.nota}/>
            </View>

            <View style={styles.seccion}>
              <EncabezadoERG texto="Opciones avanzadas" style={styles.titulo} txt={styles.txtTitulo}/>
              <TextoERG texto="Agrupar datos por" style={styles.subtitulo}/>
              <View style={styles.fila}>
                {agrupar.map((o)=>(
                  <BtnERG key={o.texto} texto={o.texto} btn={o.activa?styles.btnActivo:styles.btn} txt={o.activa?styles.txtActivo:styles.txt}/>
                ))}
              </View>
            </View>
            <View style={{ flexDirection: 'row' }}>
              <Boton
                  texto="Generar Reporte"
                  tipo="aceptar"
                  style={{ flex: 1, marginRight: 8 }}
              />
            </View>
          </ScrollView>
        </TarjetaMainERG>
        <StatusBar style="auto"/>
      </View>
        </SafeAreaView></SafeAreaProvider>
  );
}

const styles=StyleSheet.create({
    safe:{
        flex:1,
        backgroundColor: "#84a98c",
        alignItems:'center',
    },
    container:{
        flex:1,
        width:'100%',
        padding:15,
        gap:15,
    },
    scroll:{
        flex:1,
    },
    scrollContenido:{
        gap:20,
        paddingBottom:10,
    },
    seccion:{
        backgroundColor:'#52796f',
        borderRadius:15,
        padding:12,
        gap:10,
    },
    titulo:{
        flex:0,
        alignItems:'center',
    },
    txtTitulo:{
        fontSize:20,
        fontWeight:'700',
    },
    subtitulo:{
        fontSize:16,
        color:'#2f3e46',
    },
    nota:{
        fontSize:12,
        fontWeight:'500',
        color:'#cad2c5',
    },
    fila:{
        flexDirection:'row',
        flexWrap:'wrap',
        gap:8,
    },
    columna:{
        flexDirection:'column',
        gap:8,
    },
    elemento:{
        flexDirection:'row',
        alignItems:'center',
        gap:10,
    },
    etiqueta:{
        flex:2,
    },
    valor:{
        flex:1,
    },
    btn:{
        paddingHorizontal:14,
    },
    btnActivo:{
        paddingHorizontal:14,
        backgroundColor:'#354f52',
    },
    txt:{
        fontSize:14,
    },
    txtActivo:{
        fontSize:14,
        color:'#cad2c5',
    },
    btnGenerar:{
        alignSelf:'center',
        paddingHorizontal:40,
        backgroundColor:'#354f52',
    },
});