import { Device } from '../../../../domain/entities/Device';

export interface DeviceDetailTemplateProps {
  device: Device;
  roomName?: string;
  errorMessage?: string | null;
  onDismissError?: () => void;
  onTogglePower: (on: boolean) => void;
  onBrightnessChange?: (brightness: number) => void;
  onTargetTempChange?: (targetTemp: number) => void;
  onEditDevice?: (updatedName: string, newRoomId?: string) => void;
  onDeleteDevice?: () => void;
}
