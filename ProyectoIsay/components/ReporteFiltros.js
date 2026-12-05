import {View, StyleSheet, Switch} from 'react-native';
import {BubbleTextERG} from './BubbleTextERG.js';

export const ReporteFiltros=()=>{
    return(
        <View style={styles.main}>
            <View style={styles.lista}>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        <BubbleTextERG texto="Periodo del Reporte"/>
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto="DD/MM/AA a DD/MM/AA"/>
                    </View>
                </View>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        <BubbleTextERG texto="Categorías"/>
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto="Todas"/>
                    </View>
                </View>
                <View style={styles.elemento}>
                    <View style={styles.etiqueta}>
                        <BubbleTextERG texto="Datos resumidos"/>
                    </View>
                    <View style={styles.valor}>
                        <BubbleTextERG texto="Sí ----- No"/>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles=StyleSheet.create({
    main:{
        backgroundColor:'#52796F',
        borderRadius:15,
        padding:12,
    },
    lista:{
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
    }
})