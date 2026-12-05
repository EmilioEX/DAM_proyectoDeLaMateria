import {View,Text, StyleSheet} from 'react-native';
import {BtnERG} from './BtnERG';
import {useRouter} from 'expo-router'


export const TarjetaMenuUsuarioERG=()=>{
    const router=useRouter();

    return(
        <View style={styles.main}>
            <View style={styles.lista}>
                <View style={styles.elemento}>
                    <BtnERG texto="Uso de Créditos" btn={{backgroundColor:"#84a98c"}}txt={{fontWeight:700}} onPress={()=>router.push('/creditos')}/>
                </View>
                <View style={styles.elemento}>
                    <BtnERG texto="Estadísticas Personales"  btn={{backgroundColor:"#84a98c"}}txt={{fontWeight:700}} onPress={()=>router.push('/perfil/estadisticas')}/>
                </View>
                <View style={styles.elemento}>
                    <BtnERG texto="Cursos Tomados" btn={{backgroundColor:"#84a98c"}} txt={{fontWeight:700}} onPress={()=>router.push('/perfil/cursosTomados')}/>
                </View>
                <View style={styles.elemento}>
                    <BtnERG texto="Cursos Impartidos" btn={{backgroundColor:"#84a98c"}} txt={{fontWeight:700}} onPress={()=>router.push('/perfil/cursosImpartidos')}/>
                </View>
                <View style={styles.elemento}>
                    <BtnERG texto="Favoritos" btn={{backgroundColor:"#84a98c"}} txt={{fontWeight:700}} onPress={()=>router.push('/perfil/favoritos')}/>
                </View>
            </View>
        </View>
    );
}
const styles=StyleSheet.create({
    main:{
        backgroundColor:'#354f52',
        borderRadius:15,
        padding:12,
    },
    lista:{
        flexDirection:'column',
        gap:25,
    },
    elemento:{
        flexDirection:'column',
    }
})