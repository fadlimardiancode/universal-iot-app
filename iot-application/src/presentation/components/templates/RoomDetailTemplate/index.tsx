import React from 'react';
import { View, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { Card, FAB, useTheme } from 'react-native-paper';
import { RoomHeader } from '../../molecules/RoomHeader';
import { DeviceList } from '../../organisms/DeviceList';
import { AppText } from '../../atoms/AppText';
import { AppIcon } from '../../atoms/AppIcon';
import { styles } from './styles';
import { RoomDetailTemplateProps } from './types';

export const RoomDetailTemplate: React.FC<RoomDetailTemplateProps> = ({
  room,
  devices,
  errorMessage,
  onDismissError,
  onDevicePress,
  onDeviceToggle,
  onAdjustTemp,
  onAddDevicePress,
  onDeleteRoomPress,
  onRefresh,
  refreshing = false,
}) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          ) : undefined
        }
      >
        <View style={styles.headerWrapper}>
          <RoomHeader
            roomName={room.name}
            deviceCount={devices.length}
            activeCount={devices.filter((d) => d.isOn).length}
            onDelete={onDeleteRoomPress}
          />
        </View>

        {/* Error Banner */}
        {errorMessage && (
          <View style={{ marginBottom: 14 }}>
            <Card
              style={{
                backgroundColor: theme.dark ? '#3B181E' : '#FDE8E8',
                borderColor: theme.dark ? '#842029' : '#F5C2C7',
                borderWidth: 1,
                borderRadius: 12,
              }}
            >
              <Card.Content
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: theme.dark ? '#5A1A22' : '#F8D7DA',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 12,
                  }}
                >
                  <AppIcon
                    name="alert-circle-outline"
                    size={20}
                    color={theme.colors.error}
                  />
                </View>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <AppText
                    variant="caption"
                    color={theme.colors.error}
                    weight="700"
                  >
                    COMMAND FAILED • TRANSPORT ERROR
                  </AppText>
                  <AppText
                    variant="body2"
                    color={theme.dark ? '#F8D7DA' : '#842029'}
                  >
                    {errorMessage}
                  </AppText>
                </View>
                {onDismissError && (
                  <TouchableOpacity
                    onPress={onDismissError}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  >
                    <AppIcon name="close" size={18} color={theme.colors.error} />
                  </TouchableOpacity>
                )}
              </Card.Content>
            </Card>
          </View>
        )}

        <View style={styles.deviceListWrapper}>
          <DeviceList
            devices={devices}
            onPressDevice={onDevicePress}
            onToggle={onDeviceToggle}
            onAdjustTemp={onAdjustTemp}
            onAddDevice={onAddDevicePress}
          />
        </View>
      </ScrollView>
      {onAddDevicePress && (
        <FAB icon="plus" style={styles.fab} onPress={onAddDevicePress} />
      )}
    </View>
  );
};
