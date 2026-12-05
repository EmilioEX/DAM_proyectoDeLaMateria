import {TituloERG} from './TituloERG';
import {View, StyleSheet, Pressable} from 'react-native';
import  Ionicons from '@react-native-vector-icons/ionicons'
import {useRouter} from 'expo-router'


export const TituloTarjetaERG=({texto})=>{
    const router=useRouter();

    const regresar=()=>{
        if(router.canGoBack()){
            router.back();
        }else{
            router.replace('/(Tabs)/inicio');
        }
    };
    return(
        <View style={styles.main}>
            
            <Pressable style={styles.icono} onPress={regresar}>
                <Ionicons name="arrow-back" size={22} color="900"/>
            </Pressable>

            <TituloERG texto={texto}/>
        </View>
    );
}

const styles=StyleSheet.create({
    main:{
        flexDirection:"row",
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius:25,
        borderWidth:1,
        backgroundColor:"#cad2c5",
        borderColor:"#2f3e46",
        paddingHorizontal:25,
    },
    icono:{
        alignSelf:'center',
        paddingRight: 25,
    }
})