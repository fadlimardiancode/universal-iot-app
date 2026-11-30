import { IDeviceRepository } from '../../domain/repositories/IDeviceRepository';
import { Device, DeviceStatus, MqttSetPayload, MqttStatePayload } from '../../domain/entities/Device';
import { IProtocolAdapter } from '../../domain/repositories/IProtocolAdapter';
import { mqttProtocolAdapter } from '../adapters/MqttProtocolAdapter';
import { httpProtocolAdapter } from '../adapters/HttpProtocolAdapter';
import { httpService } from '../datasources/HttpService';
import { StorageService } from '../../core/utils/storage';
import { APP_CONFIG } from '../../core/constants/config';
import { INITIAL_MOCK_DEVICES } from '../datasources/MockDeviceDataSource';

export class DeviceRepositoryImpl implements IDeviceRepository {
  private adapters: Map<string, IProtocolAdapter> = new Map();
  private deviceSubscriptions: Map<string, () => void> = new Map();
  private activeOnState: ((deviceId: string, payload: MqttStatePayload) => void) | null = null;
  private activeOnStatus: ((deviceId: string, status: DeviceStatus) => void) | null = null;

  constructor() {
    this.adapters.set('mqtt', mqttProtocolAdapter);
    this.adapters.set('http', httpProtocolAdapter);
  }

  private getAdapter(device?: Device | null): IProtocolAdapter {
    const protocol = device?.protocol || 'mqtt';
    return this.adapters.get(protocol) || mqttProtocolAdapter;
  }

  private getStoredDevices(): Device[] {
    const list = StorageService.getObject<Device[]>(APP_CONFIG.STORAGE_KEYS.DEVICES);
    if (list && list.length > 0) {
      return list;
    }
    const seed = INITIAL_MOCK_DEVICES.map((d) => ({
      ...d,
      protocol: d.protocol || 'mqtt',
    }));
    StorageService.setObject(APP_CONFIG.STORAGE_KEYS.DEVICES, seed);
    return seed;
  }

  async getDevices(): Promise<Device[]> {
    const devices = await httpService.fetchDevices();
    const resolved = devices.map((d) => ({
      ...d,
      protocol: d.protocol || 'mqtt',
    }));
    StorageService.setObject(APP_CONFIG.STORAGE_KEYS.DEVICES, resolved);
    return resolved;
  }

  async getDeviceById(id: string): Promise<Device | null> {
    const device = await httpService.fetchDevice(id);
    if (!device) {
      const stored = this.getStoredDevices();
      return stored.find((d) => d.id === id) || null;
    }
    return {
      ...device,
      protocol: device.protocol || 'mqtt',
    };
  }

  async toggleDevice(id: string, currentState: boolean): Promise<Device | null> {
    const nextState = !currentState;
    const payload: MqttSetPayload = { on: nextState };

    const currentList = this.getStoredDevices();
    const device = currentList.find((d) => d.id === id);

    if (!device) {
      throw new Error(`Device with ID "${id}" was not found.`);
    }

    // Delegate to the appropriate protocol adapter
    const adapter = this.getAdapter(device);
    const success = await adapter.sendState(device, payload);
    if (!success) {
      const protocolName = (device.protocol || 'mqtt').toUpperCase();
      const endpoint =
        device.protocol === 'http'
          ? device.connectionConfig?.baseUrl || APP_CONFIG.HTTP_BASE_URL
          : device.connectionConfig?.brokerUrl || APP_CONFIG.MQTT_BROKER_URL;
      throw new Error(
        `Cannot control ${device.name}: ${protocolName} broker/server unreachable at ${endpoint}`
      );
    }

    // Update local storage cache
    const nextList = currentList.map((d) =>
      d.id === id ? { ...d, isOn: nextState, ...(d.type === 'lock' ? { isLocked: !nextState } : {}) } : d
    );
    StorageService.setObject(APP_CONFIG.STORAGE_KEYS.DEVICES, nextList);

    return nextList.find((d) => d.id === id) ?? null;
  }

  async adjustTemperature(id: string, temperature: number): Promise<Device | null> {
    const payload: MqttSetPayload = { temperature };

    const currentList = this.getStoredDevices();
    const device = currentList.find((d) => d.id === id);

    if (!device) {
      throw new Error(`Device with ID "${id}" was not found.`);
    }

    const adapter = this.getAdapter(device);
    const success = await adapter.sendState(device, payload);
    if (!success) {
      const protocolName = (device.protocol || 'mqtt').toUpperCase();
      const endpoint =
        device.protocol === 'http'
          ? device.connectionConfig?.baseUrl || APP_CONFIG.HTTP_BASE_URL
          : device.connectionConfig?.brokerUrl || APP_CONFIG.MQTT_BROKER_URL;
      throw new Error(
        `Cannot control ${device.name}: ${protocolName} broker/server unreachable at ${endpoint}`
      );
    }

    const nextList = currentList.map((d) =>
      d.id === id ? { ...d, temperature } : d
    );
    StorageService.setObject(APP_CONFIG.STORAGE_KEYS.DEVICES, nextList);

    return nextList.find((d) => d.id === id) ?? null;
  }

  async adjustBrightness(id: string, brightness: number): Promise<Device | null> {
    const payload: MqttSetPayload = { brightness };

    const currentList = this.getStoredDevices();
    const device = currentList.find((d) => d.id === id);

    if (!device) {
      throw new Error(`Device with ID "${id}" was not found.`);
    }

    const adapter = this.getAdapter(device);
    const success = await adapter.sendState(device, payload);
    if (!success) {
      const protocolName = (device.protocol || 'mqtt').toUpperCase();
      const endpoint =
        device.protocol === 'http'
          ? device.connectionConfig?.baseUrl || APP_CONFIG.HTTP_BASE_URL
          : device.connectionConfig?.brokerUrl || APP_CONFIG.MQTT_BROKER_URL;
      throw new Error(
        `Cannot control ${device.name}: ${protocolName} broker/server unreachable at ${endpoint}`
      );
    }

    const nextList = currentList.map((d) =>
      d.id === id ? { ...d, brightness } : d
    );
    StorageService.setObject(APP_CONFIG.STORAGE_KEYS.DEVICES, nextList);

    return nextList.find((d) => d.id === id) ?? null;
  }

  async addDevice(device: Device): Promise<Device> {
    const completeDevice: Device = {
      ...device,
      protocol: device.protocol || 'mqtt',
    };

    const currentList = this.getStoredDevices();
    const nextList = [...currentList, completeDevice];
    StorageService.setObject(APP_CONFIG.STORAGE_KEYS.DEVICES, nextList);

    // If HTTP device and subscription is active, start polling immediately
    if (completeDevice.protocol === 'http' && this.activeOnState && this.activeOnStatus) {
      const unsub = httpProtocolAdapter.subscribe(
        completeDevice,
        (payload) => this.activeOnState && this.activeOnState(completeDevice.id, payload),
        (status) => this.activeOnStatus && this.activeOnStatus(completeDevice.id, status)
      );
      this.deviceSubscriptions.set(completeDevice.id, unsub);
    }

    return completeDevice;
  }

  async updateDevice(device: Device): Promise<Device> {
    const currentList = this.getStoredDevices();
    const nextList = currentList.map((d) => (d.id === device.id ? { ...d, ...device } : d));
    StorageService.setObject(APP_CONFIG.STORAGE_KEYS.DEVICES, nextList);
    return device;
  }

  async removeDevice(id: string): Promise<boolean> {
    // Unsubscribe if active
    const unsub = this.deviceSubscriptions.get(id);
    if (unsub) {
      unsub();
      this.deviceSubscriptions.delete(id);
    }

    const currentList = this.getStoredDevices();
    const nextList = currentList.filter((d) => d.id !== id);
    StorageService.setObject(APP_CONFIG.STORAGE_KEYS.DEVICES, nextList);
    return true;
  }

  publishCommand(id: string, payload: MqttSetPayload): void {
    const currentList = this.getStoredDevices();
    const device = currentList.find((d) => d.id === id);
    const adapter = this.getAdapter(device);
    if (device) {
      adapter.sendState(device, payload);
    }
  }

  /**
   * Subscribe updates across both MQTT broker & HTTP polling adapters
   */
  subscribeUpdates(
    onState: (deviceId: string, payload: MqttStatePayload) => void,
    onStatus: (deviceId: string, status: DeviceStatus) => void
  ): () => void {
    this.activeOnState = onState;
    this.activeOnStatus = onStatus;

    // 1. MQTT global subscription
    const unsubMqtt = mqttProtocolAdapter.subscribe(
      { id: '+', name: '', type: 'light', roomId: '', isOn: false, status: 'online' },
      (payload) => {
        // Will be matched per device by MQTT service
      },
      () => {}
    );

    // Also connect to direct datasource callbacks for global MQTT events
    const unsubState = require('../datasources/MqttService').mqttService.onDeviceState(onState);
    const unsubStatus = require('../datasources/MqttService').mqttService.onDeviceStatus(onStatus);

    // 2. HTTP per-device polling subscription
    const currentList = StorageService.getObject<Device[]>(APP_CONFIG.STORAGE_KEYS.DEVICES) || [];
    currentList
      .filter((d) => d.protocol === 'http')
      .forEach((httpDevice) => {
        if (!this.deviceSubscriptions.has(httpDevice.id)) {
          const unsubHttp = httpProtocolAdapter.subscribe(
            httpDevice,
            (payload) => onState(httpDevice.id, payload),
            (status) => onStatus(httpDevice.id, status)
          );
          this.deviceSubscriptions.set(httpDevice.id, unsubHttp);
        }
      });

    return () => {
      this.activeOnState = null;
      this.activeOnStatus = null;
      unsubMqtt();
      unsubState();
      unsubStatus();
      this.deviceSubscriptions.forEach((unsub) => unsub());
      this.deviceSubscriptions.clear();
    };
  }
}

export const deviceRepository = new DeviceRepositoryImpl();
