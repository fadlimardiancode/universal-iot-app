import React, { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { toggleTheme } from '../../store/themeSlice';
import { setHttpReachable } from '../../store/connectivitySlice';
import { httpService } from '../../../data/datasources/HttpService';
import { APP_CONFIG } from '../../../core/constants/config';
import { SettingsTemplate } from '../../components/templates';

export const SettingsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.theme.mode);
  const isMqttConnected = useAppSelector((state) => state.connectivity.mqttConnected);
  const isHttpReachable = useAppSelector((state) => state.connectivity.httpReachable);

  useEffect(() => {
    let mounted = true;
    const checkReachability = async () => {
      const reachable = await httpService.isServerReachable();
      if (mounted) {
        dispatch(setHttpReachable(reachable));
      }
    };

    checkReachability();
    const interval = setInterval(checkReachability, 5000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [dispatch]);

  const handleToggleDarkMode = useCallback(() => {
    dispatch(toggleTheme());
  }, [dispatch]);

  return (
    <SettingsTemplate
      isDarkMode={themeMode === 'dark'}
      onToggleDarkMode={handleToggleDarkMode}
      mqttConnected={isMqttConnected}
      httpConnected={isHttpReachable}
      brokerUrl={APP_CONFIG.MQTT_BROKER_URL}
      httpServerUrl={APP_CONFIG.HTTP_BASE_URL}
      appVersion={APP_CONFIG.VERSION}
    />
  );
};
