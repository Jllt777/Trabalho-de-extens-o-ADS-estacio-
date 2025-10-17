import { Dimensions, StyleSheet } from "react-native";


export const style = StyleSheet.create({
    container:{
        flex:1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffff'
    
    },
    boxTop:{
        height: Dimensions.get('window').height/3,
        width: '100%',
        //backgroundColor: 'red',
        alignItems: 'center',
        justifyContent: 'center'
    },
    boxMid:{
        height: Dimensions.get('window').height/4,
        width: '100%',
        //backgroundColor: 'yellow',
        paddingHorizontal: 37,
        justifyContent: 'center'
    },
    boxBottom:{
        height:Dimensions.get('window').height/3,
        width: '100%',
        //backgroundColor: 'green',
        alignItems: 'center',
        justifyContent: 'center'
    },
    logo:{
            width: 300,
            height: 80
    },
    titulo:{
        fontWeight: 'bold',
        marginTop: 40,
        fontSize: 30
    },
    emailInput:{
        marginLeft: 5,
        fontSize: 18,
        marginTop: 30,
        lineHeight: 21,
    
    },
    senhainput:{
        marginLeft: 5,
        fontSize: 18,
        marginTop: 20,
    },
    BoxInput:{
        width: '100%',
        height: 40,
        borderWidth: 3,
        borderRadius: 40,
        marginTop: 10,
        flexDirection: 'row',
        borderColor: '#0011c2',
    },
    boxIcon:{
        width:50,
        height:50,
    },
    buttom:{
        width: 200,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor:'#0011c2',
        borderRadius: 40,
    },
    textButtom:{
        fontSize: 18,
        fontWeight: 'bold',
        color: '#ffffffff'
    }
})