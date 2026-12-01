import React, { useRef, useState } from 'react';
import { View, PanResponder } from 'react-native';
import { useTheme } from 'react-native-paper';
import { AppText } from '../../atoms/AppText';
import { AppButton } from '../../atoms/AppButton';
import { AppIcon } from '../../atoms/AppIcon';
import { BrightnessControlProps } from './types';
import { styles } from './styles';

export const BrightnessControl: React.FC<BrightnessControlProps> = ({
  value,
  min = 0,
  max = 100,
  presets = [0, 25, 50, 75, 100],
  onChange,
}) => {
  const theme = useTheme();
  const clampedValue = Math.max(min, Math.min(max, Math.round(value)));

  const [isDragging, setIsDragging] = useState(false);
  const [dragValue, setDragValue] = useState(clampedValue);

  const trackWidthRef = useRef(0);
  const startXRef = useRef(0);
  const dragValueRef = useRef(clampedValue);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const computeValueFromX = (x: number): number => {
    const width = trackWidthRef.current;
    if (width <= 0) {
      return dragValueRef.current;
    }
    const ratio = Math.max(0, Math.min(1, x / width));
    return Math.round(min + ratio * (max - min));
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        startXRef.current = evt.nativeEvent.locationX;
        const next = computeValueFromX(startXRef.current);
        dragValueRef.current = next;
        setDragValue(next);
        setIsDragging(true);
      },
      onPanResponderMove: (_evt, gestureState) => {
        const next = computeValueFromX(startXRef.current + gestureState.dx);
        dragValueRef.current = next;
        setDragValue(next);
      },
      onPanResponderRelease: (_evt, gestureState) => {
        const finalValue = computeValueFromX(startXRef.current + gestureState.dx);
        dragValueRef.current = finalValue;
        setIsDragging(false);
        onChangeRef.current(finalValue);
      },
      onPanResponderTerminate: () => {
        setIsDragging(false);
      },
    })
  ).current;

  const displayValue = isDragging ? dragValue : clampedValue;
  const percentage = ((displayValue - min) / Math.max(1, max - min)) * 100;

  return (
    <View>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <AppIcon name="brightness-6" size={20} color={theme.colors.primary} />
          <AppText variant="subtitle1" weight="600">
            Brightness
          </AppText>
        </View>
        <AppText variant="h3" color={theme.colors.primary} weight="700">
          {displayValue}%
        </AppText>
      </View>

      <View style={styles.sliderContainer}>
        <View
          testID="brightness-slider-track"
          style={styles.sliderTouchArea}
          onLayout={(e) => {
            trackWidthRef.current = e.nativeEvent.layout.width;
          }}
          {...panResponder.panHandlers}
        >
          <View
            pointerEvents="none"
            style={[styles.track, { backgroundColor: theme.colors.surfaceVariant }]}
          >
            <View
              style={[
                styles.fill,
                {
                  width: `${percentage}%`,
                  backgroundColor: theme.colors.primary,
                },
              ]}
            />
          </View>
          <View
            pointerEvents="none"
            style={[
              styles.thumb,
              {
                left: `${percentage}%`,
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.primary,
              },
            ]}
          />
        </View>

        <View style={styles.scaleRow}>
          <AppText variant="caption" color={theme.colors.onSurfaceVariant}>
            {min}%
          </AppText>
          <AppText variant="caption" color={theme.colors.onSurfaceVariant}>
            {Math.round((min + max) / 2)}%
          </AppText>
          <AppText variant="caption" color={theme.colors.onSurfaceVariant}>
            {max}%
          </AppText>
        </View>
      </View>

      <View style={styles.presetRow}>
        {presets.map((level) => (
          <AppButton
            key={level}
            label={`${level}%`}
            variant={displayValue === level ? 'primary' : 'outlined'}
            size="sm"
            style={styles.presetButton}
            onPress={() => onChange(level)}
          />
        ))}
      </View>
    </View>
  );
};

export * from './types';
