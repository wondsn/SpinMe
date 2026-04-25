import React, { forwardRef, useImperativeHandle, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import Svg, { Path, Text as SvgText, Circle } from 'react-native-svg';
import { ROULETTE_COLORS } from '../constants/colors';
import { useTheme } from '../contexts/ThemeContext';
import { playRouletteSound, playTickSound, stopAllSounds } from '../utils/sound';

const { width } = Dimensions.get('window');
const WHEEL_SIZE = width * 0.9;
const RADIUS = WHEEL_SIZE / 2;

interface RouletteProps {
  choices: { id: string; text: string }[];
  onSpinEnd: (selected: { id: string; text: string }) => void;
  soundEnabled?: boolean;
}

export interface RouletteRef {
  spin: () => void;
}

const Roulette = forwardRef<RouletteRef, RouletteProps>(({ choices, onSpinEnd, soundEnabled = true }, ref) => {
  const { currentTheme } = useTheme();
  const rotation = useSharedValue(0);

  const getPath = (index: number, total: number) => {
    const angle = 360 / total;
    const startAngle = index * angle;
    const endAngle = startAngle + angle;
    
    const x1 = RADIUS + RADIUS * Math.cos((Math.PI * startAngle) / 180);
    const y1 = RADIUS + RADIUS * Math.sin((Math.PI * startAngle) / 180);
    const x2 = RADIUS + RADIUS * Math.cos((Math.PI * endAngle) / 180);
    const y2 = RADIUS + RADIUS * Math.sin((Math.PI * endAngle) / 180);

    return `M${RADIUS},${RADIUS} L${x1},${y1} A${RADIUS},${RADIUS} 0 ${angle > 180 ? 1 : 0},1 ${x2},${y2} Z`;
  };

  const spin = () => {
    const totalChoices = choices.length;
    if (totalChoices < 2) return;

    if (soundEnabled) {
      playRouletteSound();
    }

    const fullSpins = 5 + Math.floor(Math.random() * 5);
    const randomExtraAngle = Math.floor(Math.random() * 360);
    const finalAngle = rotation.value + (fullSpins * 360) + randomExtraAngle;

    rotation.value = withTiming(
      finalAngle,
      { duration: 4000, easing: Easing.out(Easing.cubic) },
      async (finished) => {
        if (finished) {
          await stopAllSounds();          
          const anglePerChoice = 360 / choices.length;
          const stoppedAngle = finalAngle % 360;
          const winningAngle = (270 - stoppedAngle + 360) % 360;
          const selectedIndex = Math.floor(winningAngle / anglePerChoice);
          runOnJS(onSpinEnd)(choices[selectedIndex]);
        }
      }
    );
  };
  
  useImperativeHandle(ref, () => ({ spin }));

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  const styles = createStyles(currentTheme);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.wheel, animatedStyle]}>
        <Svg height={WHEEL_SIZE} width={WHEEL_SIZE} viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}>
          {choices.length === 1 ? (
            <>
              <Circle cx={RADIUS} cy={RADIUS} r={RADIUS} fill={ROULETTE_COLORS[0]} />
              <SvgText
                x={RADIUS}
                y={RADIUS}
                fontSize="24"
                fill="#fff"
                fontWeight="bold"
                textAnchor="middle"
                alignmentBaseline="middle"
              >
                {choices[0].text}
              </SvgText>
            </>
          ) : (
            choices.map((choice, index) => {
              const angle = 360 / choices.length;
              const textAngle = (index * angle + angle / 2) * (Math.PI / 180);
              const textX = RADIUS + (RADIUS * 0.6) * Math.cos(textAngle);
              const textY = RADIUS + (RADIUS * 0.6) * Math.sin(textAngle);

              return (
                <React.Fragment key={choice.id}>
                  <Path d={getPath(index, choices.length)} fill={ROULETTE_COLORS[index % ROULETTE_COLORS.length]} />
                  <SvgText
                    x={textX}
                    y={textY}
                    fontSize="16"
                    fill="#fff"
                    fontWeight="bold"
                    textAnchor="middle"
                    alignmentBaseline="middle"
                    transform={`rotate(${(index * angle + angle / 2)}, ${textX}, ${textY})`}
                  >
                    {choice.text}
                  </SvgText>
                </React.Fragment>
              );
            })
          )}
        </Svg>
      </Animated.View>
      <View style={styles.pointer} />
    </View>
  );
});

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    height: WHEEL_SIZE + 20,
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointer: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 15,
    borderRightWidth: 15,
    borderBottomWidth: 30,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: theme.primary,
    position: 'absolute',
    top: -10,
    left: WHEEL_SIZE / 2 - 15,
    transform: [{ rotate: '180deg' }],
  },
});

Roulette.displayName = 'Roulette';

export default Roulette; 