import { createAppContainer } from 'react-navigation';
import { createStackNavigator } from 'react-navigation-stack';
import { createBottomTabNavigator } from 'react-navigation-tabs';

import DetailsScreen from '../screens/DetailsScreen';
import HistoryScreen from '../screens/HistoryScreen';
import HomeScreen from '../screens/HomeScreen';
import MedicationsScreen from '../screens/MedicationsScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ReminderScreen from '../screens/ReminderScreen';

// Import do BottomTabBar customizado
import BottomTabBar from '../components/BottomTabBar';

const MedicationsStack = createStackNavigator({
  Medications: {
    screen: MedicationsScreen,
    navigationOptions: {
      headerShown: false,
    },
  },
  Register: {
    screen: RegisterScreen,
    navigationOptions: {
      headerShown: false,
    },
  },
  Details: {
    screen: DetailsScreen,
    navigationOptions: {
      headerShown: false,
    },
  },
});

const HistoryStack = createStackNavigator({
  History: {
    screen: HistoryScreen,
    navigationOptions: {
      headerShown: false,
    },
  },
});

const ReminderStack = createStackNavigator({
  Reminder: {
    screen: ReminderScreen,
    navigationOptions: {
      headerShown: false,
    },
  },
});

const HomeStack = createStackNavigator({
  Home: {
    screen: HomeScreen,
    navigationOptions: {
      headerShown: false,
    },
  },
});

// Configuração com BottomTabBar customizado
const TabNavigator = createBottomTabNavigator(
  {
    HOME: {
      screen: HomeStack,
      navigationOptions: {
        tabBarLabel: 'HOME',
      },
    },
    MEDICAMENTOS: {
      screen: MedicationsStack,
      navigationOptions: {
        tabBarLabel: 'MEDICAMENTOS',
      },
    },
    LEMBRETE: {
      screen: ReminderStack,
      navigationOptions: {
        tabBarLabel: 'LEMBRETE',
      },
    },
    HISTORICO: {
      screen: HistoryStack,
      navigationOptions: {
        tabBarLabel: 'HISTÓRICO',
      },
    },
  },
  {
    // Usa o BottomTabBar customizado
    tabBarComponent: (props) => <BottomTabBar {...props} />,
    
    // Remove configurações antigas que são tratadas no componente customizado
    tabBarOptions: {
      // As configurações agora estão no BottomTabBar.js
    },
  }
);

export default createAppContainer(TabNavigator);