import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Device, DeviceStatus, MqttStatePayload } from '../../domain/entities/Device';
import { deviceRepository } from '../../data/repositories/DeviceRepositoryImpl';

export interface DeviceState {
  devices: Device[];
  loading: boolean;
  error: string | null;
  selectedDeviceId: string | null;
}

const initialState: DeviceState = {
  devices: [],
  loading: false,
  error: null,
  selectedDeviceId: null,
};

export const fetchDevices = createAsyncThunk<Device[]>(
  'devices/fetchDevices',
  async (_, { rejectWithValue }) => {
    try {
      return await deviceRepository.getDevices();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to fetch devices');
    }
  }
);

export const toggleDeviceAction = createAsyncThunk<
  Device | null,
  { id: string; currentState: boolean }
>('devices/toggleDevice', async ({ id, currentState }, { rejectWithValue }) => {
  try {
    return await deviceRepository.toggleDevice(id, currentState);
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to toggle device');
  }
});

export const adjustTemperatureAction = createAsyncThunk<
  Device | null,
  { id: string; temperature: number }
>('devices/adjustTemperature', async ({ id, temperature }, { rejectWithValue }) => {
  try {
    return await deviceRepository.adjustTemperature(id, temperature);
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to adjust temperature');
  }
});

export const adjustBrightnessAction = createAsyncThunk<
  Device | null,
  { id: string; brightness: number; previousBrightness?: number }
>('devices/adjustBrightness', async ({ id, brightness }, { rejectWithValue }) => {
  try {
    return await deviceRepository.adjustBrightness(id, brightness);
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to adjust brightness');
  }
});

export const addDeviceAction = createAsyncThunk<Device, Device>(
  'devices/addDevice',
  async (device, { rejectWithValue }) => {
    try {
      return await deviceRepository.addDevice(device);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to add device');
    }
  }
);

export const updateDeviceAction = createAsyncThunk<Device, Device>(
  'devices/updateDevice',
  async (device, { rejectWithValue }) => {
    try {
      return await deviceRepository.updateDevice(device);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to update device');
    }
  }
);

export const removeDeviceAction = createAsyncThunk<string, string>(
  'devices/removeDevice',
  async (id, { rejectWithValue }) => {
    try {
      await deviceRepository.removeDevice(id);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to remove device');
    }
  }
);

export const deviceSlice = createSlice({
  name: 'devices',
  initialState,
  reducers: {
    setDevices: (state, action: PayloadAction<Device[]>) => {
      state.devices = action.payload;
    },
    setSelectedDevice: (state, action: PayloadAction<string | null>) => {
      state.selectedDeviceId = action.payload;
    },
    // Called when an MQTT state update message arrives (real-time sync)
    updateDeviceFromMqtt: (
      state,
      action: PayloadAction<{ id: string; payload: MqttStatePayload }>
    ) => {
      const { id, payload } = action.payload;
      const index = state.devices.findIndex((d) => d.id === id);
      if (index !== -1) {
        const current = state.devices[index];
        state.devices[index] = {
          ...current,
          status: 'online',
          isOn: payload.on !== undefined ? payload.on : current.isOn,
          brightness: payload.brightness !== undefined ? payload.brightness : current.brightness,
          temperature: payload.temperature !== undefined ? payload.temperature : current.temperature,
          humidity: payload.humidity !== undefined ? payload.humidity : current.humidity,
          isLocked: payload.isLocked !== undefined ? payload.isLocked : current.isLocked,
        };
      }
    },
    // Called when an MQTT status update message arrives (online/offline)
    updateDeviceStatusFromMqtt: (
      state,
      action: PayloadAction<{ id: string; status: DeviceStatus }>
    ) => {
      const { id, status } = action.payload;
      const index = state.devices.findIndex((d) => d.id === id);
      if (index !== -1) {
        state.devices[index].status = status;
      }
    },
    clearDeviceError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch devices
      .addCase(fetchDevices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDevices.fulfilled, (state, action) => {
        state.loading = false;
        state.devices = action.payload;
      })
      .addCase(fetchDevices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Toggle device (optimistic)
      .addCase(toggleDeviceAction.pending, (state, action) => {
        const { id, currentState } = action.meta.arg;
        const index = state.devices.findIndex((d) => d.id === id);
        if (index !== -1) {
          state.devices[index].isOn = !currentState;
          if (state.devices[index].type === 'lock') {
            state.devices[index].isLocked = currentState;
          }
        }
      })
      .addCase(toggleDeviceAction.fulfilled, (state, action) => {
        if (action.payload) {
          const index = state.devices.findIndex((d) => d.id === action.payload!.id);
          if (index !== -1) {
            state.devices[index] = action.payload;
          }
        }
      })
      .addCase(toggleDeviceAction.rejected, (state, action) => {
        const { id, currentState } = action.meta.arg;
        const index = state.devices.findIndex((d) => d.id === id);
        if (index !== -1) {
          state.devices[index].isOn = currentState;
          if (state.devices[index].type === 'lock') {
            state.devices[index].isLocked = !currentState;
          }
        }
        state.error = action.payload as string;
      })
      // Adjust temperature
      .addCase(adjustTemperatureAction.fulfilled, (state, action) => {
        if (action.payload) {
          const index = state.devices.findIndex((d) => d.id === action.payload!.id);
          if (index !== -1) {
            state.devices[index] = action.payload;
          }
        }
      })
      .addCase(adjustTemperatureAction.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Adjust brightness (optimistic with rollback)
      .addCase(adjustBrightnessAction.pending, (state, action) => {
        const { id, brightness } = action.meta.arg;
        const index = state.devices.findIndex((d) => d.id === id);
        if (index !== -1) {
          state.devices[index].brightness = brightness;
        }
      })
      .addCase(adjustBrightnessAction.fulfilled, (state, action) => {
        if (action.payload) {
          const index = state.devices.findIndex((d) => d.id === action.payload!.id);
          if (index !== -1) {
            state.devices[index] = action.payload;
          }
        }
      })
      .addCase(adjustBrightnessAction.rejected, (state, action) => {
        const { id, previousBrightness } = action.meta.arg;
        if (previousBrightness !== undefined) {
          const index = state.devices.findIndex((d) => d.id === id);
          if (index !== -1) {
            state.devices[index].brightness = previousBrightness;
          }
        }
        state.error = action.payload as string;
      })
      // Add device
      .addCase(addDeviceAction.fulfilled, (state, action) => {
        state.devices.push(action.payload);
      })
      // Update device
      .addCase(updateDeviceAction.fulfilled, (state, action) => {
        const index = state.devices.findIndex((d) => d.id === action.payload.id);
        if (index !== -1) {
          state.devices[index] = action.payload;
        }
      })
      .addCase(updateDeviceAction.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      // Remove device
      .addCase(removeDeviceAction.fulfilled, (state, action) => {
        state.devices = state.devices.filter((d) => d.id !== action.payload);
      });
  },
});

export const {
  setDevices,
  setSelectedDevice,
  updateDeviceFromMqtt,
  updateDeviceStatusFromMqtt,
  clearDeviceError,
} = deviceSlice.actions;

export default deviceSlice.reducer;
