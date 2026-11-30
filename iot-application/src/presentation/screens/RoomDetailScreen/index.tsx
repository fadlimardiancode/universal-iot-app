import React, { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  toggleDeviceAction,
  adjustTemperatureAction,
  addDeviceAction,
  clearDeviceError,
} from '../../store/deviceSlice';
import { deleteRoomAction } from '../../store/roomSlice';
import { RoomDetailTemplate } from '../../components/templates';
import { AddDeviceForm } from '../../components/organisms';
import { DeviceType, DeviceProtocol, DeviceConnectionConfig } from '../../../domain/entities/Device';
import { RootStackParamList } from '../../navigation/types';

export const RoomDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'RoomDetail'>>();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();

  const { roomId } = route.params;
  const room = useAppSelector((state) =>
    state.rooms.rooms.find((r) => r.id === roomId),
  );
  const allRooms = useAppSelector((state) => state.rooms.rooms);
  const devices = useAppSelector((state) =>
    state.devices.devices.filter((d) => d.roomId === roomId),
  );
  const isMqttConnected = useAppSelector((state) => state.connectivity.mqttConnected);
  const isHttpReachable = useAppSelector((state) => state.connectivity.httpReachable);
  const deviceError = useAppSelector((state) => state.devices.error);

  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleDevicePress = useCallback(
    (deviceId: string) => {
      navigation.navigate('DeviceDetail', { deviceId });
    },
    [navigation],
  );

  const handleDeviceToggle = useCallback(
    async (deviceId: string, currentState: boolean) => {
      const res = await dispatch(toggleDeviceAction({ id: deviceId, currentState }));
      if (toggleDeviceAction.rejected.match(res)) {
        Alert.alert(
          'Failed to Control Device',
          (res.payload as string) || 'Connection to broker or server failed.',
          [{ text: 'OK', onPress: () => dispatch(clearDeviceError()) }]
        );
      }
    },
    [dispatch],
  );

  const handleAdjustTemp = useCallback(
    async (deviceId: string, delta: number) => {
      const dev = devices.find((d) => d.id === deviceId);
      if (dev && dev.temperature !== undefined) {
        const res = await dispatch(
          adjustTemperatureAction({ id: deviceId, temperature: dev.temperature + delta })
        );
        if (adjustTemperatureAction.rejected.match(res)) {
          Alert.alert(
            'Failed to Adjust Temperature',
            (res.payload as string) || 'Connection to broker or server failed.',
            [{ text: 'OK', onPress: () => dispatch(clearDeviceError()) }]
          );
        }
      }
    },
    [dispatch, devices],
  );

  const handleAddDevice = useCallback(
    (newDevice: {
      name: string;
      type: DeviceType;
      roomId: string;
      protocol: DeviceProtocol;
      connectionConfig?: DeviceConnectionConfig;
    }) => {
      const isTransportAvailable =
        newDevice.protocol === 'http' ? isHttpReachable : isMqttConnected;

      dispatch(
        addDeviceAction({
          id: `dev_${Date.now()}`,
          name: newDevice.name,
          type: newDevice.type,
          roomId: newDevice.roomId,
          status: isTransportAvailable ? 'online' : 'offline',
          isOn: newDevice.type === 'sensor' ? true : false,
          protocol: newDevice.protocol,
          connectionConfig: newDevice.connectionConfig,
          ...(newDevice.type === 'light' ? { brightness: 100 } : {}),
          ...(newDevice.type === 'sensor' || newDevice.type === 'thermostat'
            ? { temperature: 24, humidity: 55 }
            : {}),
        }),
      );
    },
    [dispatch, isHttpReachable, isMqttConnected],
  );

  const handleDeleteRoom = useCallback(() => {
    dispatch(deleteRoomAction(roomId));
    navigation.goBack();
  }, [dispatch, roomId, navigation]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  }, []);

  if (!room) {
    return null;
  }

  return (
    <>
      <RoomDetailTemplate
        room={room}
        devices={devices}
        errorMessage={deviceError}
        onDismissError={() => dispatch(clearDeviceError())}
        onDevicePress={handleDevicePress}
        onDeviceToggle={handleDeviceToggle}
        onAdjustTemp={handleAdjustTemp}
        onAddDevicePress={() => setModalVisible(true)}
        onDeleteRoomPress={handleDeleteRoom}
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />
      <AddDeviceForm
        visible={modalVisible}
        onDismiss={() => setModalVisible(false)}
        onSubmit={handleAddDevice}
        rooms={allRooms}
        initialRoomId={roomId}
      />
    </>
  );
};
