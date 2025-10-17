import { StyleSheet,Dimensions} from "react-native";


export const style = StyleSheet.create({
    boxInput:{
        width:'100%',
        height:'100%',
        borderWidth:3,
        borderRadius:40,
        borderColor:'#0011c2',
        marginTop:10,
        flexDirection:'row',
        alignItems:'center',
        justifyContent:'space-around',
        paddingHorizontal:15

    },
    input:{
        height:'100%',
        width:'100%',
        borderColor:'black',
        fontSize:  16,
      //marginTop: 10,
        lineHeight: 10,
        paddingVertical:0,
        paddingHorizontal:13,
        textAlignVertical:'auto',
        borderRadius:40
    },
    titleInput:{
        marginLeft:5,
        color:'#808080ff',
        marginTop:20,
    },
    Button:{
        width:'10%',
    },
    Icon:{
        width:'100%',
    }
    
})