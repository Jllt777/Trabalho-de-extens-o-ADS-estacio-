import React,{ useState } from "react";
import { style } from "./styles";
import Logo from "../../assets/logo acjf.png";
import {Text, View,Image, Alert, TextInput, TouchableOpacity, ActivityIndicator} from 'react-native'
import { useNavigation,NavigationProp  } from '@react-navigation/native';
import { MaterialIcons,Octicons} from "@expo/vector-icons";
import { Input } from "../../components/input";
import { Button } from "../../components/Button";
import { supabase } from "../../lib/supabase";


export default function Login (){
    const navigation = useNavigation<NavigationProp<any>>();

    const [email,setEmail]               = useState('');
    const [password,setPassword]         = useState('');
    const [showPassword,setShowPassword] = useState(false);
    const [loading,setLoading]           = useState(false);

    async function getLogin() {
        try {
            setLoading(true)
            
            const {data, error} = await supabase.auth.signInWithPassword({
                email : email,
                password : password,
            })
            
            if (error) {
                Alert.alert('Error', error.message)
                return
            }

            navigation.navigate("BottomRoutes")

        } catch (error) {
            console.log(error)
        }finally{
            setLoading(false)
        }
    }


    return(
        <View style={style.container}>
            <View style={style.boxTop}>
                <Image 
                    source={Logo} 
                    style={style.logo}
                    resizeMode="contain"
                />
                <Text style={style.titulo}> Bem vindo!</Text>
            </View>
            <View style={style.boxMid}>
                <Text style={style.emailInput}>Endereço de email:</Text>
                <Input
                     autoCapitalize="none"
                     value={email}
                     onChangeText={setEmail}
                     multiline={false}
                     
                />
               <Text style={style.senhainput}>Senha:</Text>
                <Input
                    value={password}
                    onChangeText={setPassword}
                    IconRigth={Octicons}
                    iconRightName={showPassword ? "eye" : "eye-closed"}
                    onIconRigthPress={() => setShowPassword(!showPassword)}
                    secureTextEntry={!showPassword}
                    multiline={false}
                />
            </View>
            <View style={style.boxBottom}>
                 <Button
                    text="Entrar"
                    loading={loading}
                    onPress={()=>getLogin()}                 
                 />
            </View>
        </View>
    )
}