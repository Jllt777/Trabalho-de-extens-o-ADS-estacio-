import { createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import Home from '../pages/home';
import User from '../pages/user';
import {Ionicons} from '@expo/vector-icons'
import Entypo from '@expo/vector-icons/Entypo';


const Tab = createBottomTabNavigator();

export default function BottomRoutes() {
    return(
        <Tab.Navigator
        screenOptions={{
            headerShown:false,
            tabBarStyle:{
                position: 'absolute',
                backgroundColor: '#0011c2',
                borderTopWidth: 0,
                bottom:14,
                left: 3,
                elevation: 10,
                borderRadius: 4,
                height: 60,

            }
        }}
        >
        <Tab.Screen 
            name="Home" 
            component={Home}
            options={{
                tabBarIcon: ({color, size, focused}) => {
                        return<Entypo name="home" size={size} color="#ffff" />
                    }
                }    
            }
        />
        <Tab.Screen 
            name="User" 
            component={User}
             options={{
                tabBarIcon: ({color, size, focused}) => {
                        return<Entypo name="calendar" size={size} color="#ffff" />
                    }
                }    
            }
        />
        </Tab.Navigator>
    )
}