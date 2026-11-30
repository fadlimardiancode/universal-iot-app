import React, { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  toggleDeviceAction,
  adjustTemperatureAction,
  addDeviceAction,
  clearDeviceError,
} from '../../store/deviceSlice';
import { DashboardTemplate } from '../../components/templates';
import { AddDeviceForm } from '../../components/organisms';
import { DeviceType, DeviceProtocol, DeviceConnectionConfig } from '../../../domain/entities/Device';
import { RootStackParamList } from '../../navigation/types';
import { automationScheduler } from '../../../core/services/AutomationScheduler';

export const HomeScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const devices = useAppSelector((state) => state.devices.devices);
  const rooms = useAppSelector((state) => state.rooms.rooms);
  const automations = useAppSelector((state) => state.automations.automations);
  const isMqttConnected = useAppSelector((state) => state.connectivity.mqttConnected);
  const isHttpReachable = useAppSelector((state) => state.connectivity.httpReachable);
  const deviceError = useAppSelector((state) => state.devices.error);

  const [refreshing, setRefreshing] = useState(false);
  const [addDeviceVisible, setAddDeviceVisible] = useState(false);

  const totalDevices = devices.length;
  const onlineDevices = devices.filter((d) => d.status === 'online').length;
  const activeRooms = rooms.length;

  const thermoDevices = devices.filter((d) => d.type === 'thermostat' && d.temperature !== undefined);
  const averageTemperature =
    thermoDevices.length > 0
      ? thermoDevices.reduce((acc, curr) => acc + (curr.temperature ?? 0), 0) / thermoDevices.length
      : undefined;

  // Next scheduled automation info
  const nextScheduled = automationScheduler.getNextAutomation();
  const nextTargetDevice = nextScheduled
    ? devices.find((d) => d.id === nextScheduled.automation.deviceId)
    : undefined;

  const nextAutomationInfo = nextScheduled
    ? {
        ruleName: nextScheduled.automation.name,
        time: nextScheduled.automation.scheduledTime,
        deviceName: nextTargetDevice?.name || nextScheduled.automation.deviceId,
        actionText:
          nextScheduled.automation.action === 'turnOn'
            ? 'Turn ON'
            : nextScheduled.automation.action === 'turnOff'
            ? 'Turn OFF'
            : `Set Temp to ${nextScheduled.automation.value}°C`,
      }
    : null;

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

  const handleRoomPress = useCallback(
    (roomId: string) => {
      const room = rooms.find((r) => r.id === roomId);
      navigation.navigate('RoomDetail', { roomId, roomName: room?.name || 'Room' });
    },
    [navigation, rooms],
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 600);
  }, []);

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

  return (
    <>
      <DashboardTemplate
        mqttConnected={isMqttConnected}
        totalDevices={totalDevices}
        onlineDevices={onlineDevices}
        activeRooms={activeRooms}
        averageTemperature={averageTemperature}
        rooms={rooms}
        devices={devices}
        favoriteDevices={devices.slice(0, 5)}
        nextAutomation={nextAutomationInfo}
        errorMessage={deviceError}
        onDismissError={() => dispatch(clearDeviceError())}
        onAddDevicePress={() => setAddDeviceVisible(true)}
        onDevicePress={handleDevicePress}
        onDeviceToggle={handleDeviceToggle}
        onAdjustTemp={handleAdjustTemp}
        onRoomPress={handleRoomPress}
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />
      <AddDeviceForm
        visible={addDeviceVisible}
        onDismiss={() => setAddDeviceVisible(false)}
        onSubmit={handleAddDevice}
        rooms={rooms}
      />
    </>
  );
};
