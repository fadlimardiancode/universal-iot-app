import React, { useCallback } from 'react';
import { Alert } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  toggleDeviceAction,
  adjustTemperatureAction,
  adjustBrightnessAction,
  removeDeviceAction,
  clearDeviceError,
} from '../../store/deviceSlice';
import { DeviceDetailTemplate } from '../../components/templates';
import { RootStackParamList } from '../../navigation/types';

export const DeviceDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'DeviceDetail'>>();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();

  const { deviceId } = route.params;
  const device = useAppSelector((state) =>
    state.devices.devices.find((d) => d.id === deviceId),
  );
  const deviceError = useAppSelector((state) => state.devices.error);
  const rooms = useAppSelector((state) => state.rooms.rooms);
  const room = rooms.find((r) => r.id === device?.roomId);

  const handleTogglePower = useCallback(async () => {
    if (!device) return;
    const res = await dispatch(toggleDeviceAction({ id: device.id, currentState: device.isOn }));
    if (toggleDeviceAction.rejected.match(res)) {
      Alert.alert(
        'Failed to Control Device',
        (res.payload as string) || 'Connection to broker or server failed.',
        [{ text: 'OK', onPress: () => dispatch(clearDeviceError()) }]
      );
    }
  }, [dispatch, device]);

  const handleBrightnessChange = useCallback(async (brightness: number) => {
    if (!device) return;
    const res = await dispatch(adjustBrightnessAction({ id: device.id, brightness }));
    if (adjustBrightnessAction.rejected.match(res)) {
      Alert.alert(
        'Failed to Adjust Brightness',
        (res.payload as string) || 'Connection to broker or server failed.',
        [{ text: 'OK', onPress: () => dispatch(clearDeviceError()) }]
      );
    }
  }, [dispatch, device]);

  const handleTargetTempChange = useCallback(async (targetTemperature: number) => {
    if (!device) return;
    const res = await dispatch(
      adjustTemperatureAction({
        id: device.id,
        temperature: targetTemperature,
      })
    );
    if (adjustTemperatureAction.rejected.match(res)) {
      Alert.alert(
        'Failed to Adjust Temperature',
        (res.payload as string) || 'Connection to broker or server failed.',
        [{ text: 'OK', onPress: () => dispatch(clearDeviceError()) }]
      );
    }
  }, [dispatch, device]);

  const handleDeleteDevice = useCallback(() => {
    if (!device) return;
    dispatch(removeDeviceAction(device.id));
    navigation.goBack();
  }, [dispatch, device, navigation]);

  if (!device) {
    return null;
  }

  return (
    <DeviceDetailTemplate
      device={device}
      roomName={room?.name}
      errorMessage={deviceError}
      onDismissError={() => dispatch(clearDeviceError())}
      onTogglePower={handleTogglePower}
      onBrightnessChange={handleBrightnessChange}
      onTargetTempChange={handleTargetTempChange}
      onDeleteDevice={handleDeleteDevice}
    />
  );
};
