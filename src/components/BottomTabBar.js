import { FontAwesome5 } from '@expo/vector-icons'; // Bootstrap usa FontAwesome5
import PropTypes from 'prop-types';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const BottomTabBar = ({ state, descriptors, navigation }) => {
  // Mapeamento de ícones Bootstrap (FontAwesome5)
  const icons = {
    HOME: 'house',
    MEDICAMENTOS: 'capsules',
    LEMBRETE: 'bell',
    HISTORICO: 'history',
  };

  const labels = {
    HOME: 'HOME',
    MEDICAMENTOS: 'MEDICAMENTOS',
    LEMBRETE: 'LEMBRETE',
    HISTORICO: 'HISTÓRICO',
  };

  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = labels[route.name] || route.name;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tab}
            activeOpacity={0.7}
          >
            <FontAwesome5
              name={icons[route.name] || 'square'}
              size={22}
              color={isFocused ? '#2E8B57' : 'gray'}
              solid={isFocused} // Sólido quando ativo
            />
            <Text
              style={[
                styles.label,
                { color: isFocused ? '#2E8B57' : 'gray' }
              ]}
            >
              {label}
            </Text>
            
            {/* Indicador visual de tab ativa */}
            {isFocused && (
              <View style={styles.activeIndicator} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingVertical: 8,
    paddingBottom: 10, // Espaço extra para o indicador
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 5,
    position: 'relative',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    width: 40,
    height: 3,
    backgroundColor: '#2E8B57',
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
});

BottomTabBar.propTypes = {
  state: PropTypes.object.isRequired,
  descriptors: PropTypes.object.isRequired,
  navigation: PropTypes.object.isRequired,
};

export default BottomTabBar;