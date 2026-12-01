import React, { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Portal, Modal, useTheme } from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  toggleDeviceAction,
  adjustTemperatureAction,
  adjustBrightnessAction,
  updateDeviceAction,
  removeDeviceAction,
  clearDeviceError,
} from '../../store/deviceSlice';
import { DeviceDetailTemplate } from '../../components/templates';
import { FormField } from '../../components/molecules/FormField';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { RootStackParamList } from '../../navigation/types';

export const DeviceDetailScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'DeviceDetail'>>();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const theme = useTheme();

  const { deviceId } = route.params;
  const device = useAppSelector((state) =>
    state.devices.devices.find((d) => d.id === deviceId),
  );
  const rooms = useAppSelector((state) => state.rooms.rooms);
  const room = rooms.find((r) => r.id === device?.roomId);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editNameError, setEditNameError] = useState('');

  const handleOpenEdit = useCallback(() => {
    if (!device) return;
    setEditName(device.name);
    setEditNameError('');
    setEditModalVisible(true);
  }, [device]);

  const handleSaveEdit = useCallback(async () => {
    if (!device) return;
    const trimmed = editName.trim();
    if (!trimmed) {
      setEditNameError('Device name cannot be empty');
      return;
    }
    try {
      await dispatch(
        updateDeviceAction({
          ...device,
          name: trimmed,
        })
      ).unwrap();
      setEditModalVisible(false);
      setEditNameError('');
    } catch (err: any) {
      Alert.alert('Failed to Update Device', err.message || 'Could not save changes.');
    }
  }, [dispatch, device, editName]);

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
    const res = await dispatch(
      adjustBrightnessAction({
        id: device.id,
        brightness,
        previousBrightness: device.brightness ?? 0,
      })
    );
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
    <>
      <DeviceDetailTemplate
        device={device}
        roomName={room?.name}
        onTogglePower={handleTogglePower}
        onBrightnessChange={handleBrightnessChange}
        onTargetTempChange={handleTargetTempChange}
        onEditDevice={handleOpenEdit}
        onDeleteDevice={handleDeleteDevice}
      />

      <Portal>
        <Modal
          visible={editModalVisible}
          onDismiss={() => setEditModalVisible(false)}
          contentContainerStyle={{
            backgroundColor: theme.colors.surface,
            marginHorizontal: 20,
            padding: 24,
            borderRadius: 16,
          }}
        >
          <AppText variant="h3" style={{ marginBottom: 16 }}>
            Edit Device Name
          </AppText>
          <FormField
            label="Device Name *"
            placeholder="Enter device name"
            value={editName}
            onChangeText={(text) => {
              setEditName(text);
              if (editNameError) setEditNameError('');
            }}
            error={editNameError}
          />
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
            <View style={{ flex: 1 }}>
              <AppButton
                label="Cancel"
                variant="outlined"
                onPress={() => {
                  setEditModalVisible(false);
                  setEditNameError('');
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton
                label="Save Changes"
                variant="primary"
                onPress={handleSaveEdit}
              />
            </View>
          </View>
        </Modal>
      </Portal>
    </>
  );
};
