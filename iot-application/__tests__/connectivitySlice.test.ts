import connectivityReducer, {
  setMqttConnected,
  setHttpReachable,
  ConnectivityState,
} from '../src/presentation/store/connectivitySlice';

describe('connectivitySlice', () => {
  const initialState: ConnectivityState = {
    mqttConnected: false,
    httpReachable: false,
  };

  it('should return initial state by default', () => {
    expect(connectivityReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle setMqttConnected', () => {
    const nextState = connectivityReducer(initialState, setMqttConnected(true));
    expect(nextState.mqttConnected).toBe(true);
    expect(nextState.httpReachable).toBe(false);

    const disconnectedState = connectivityReducer(nextState, setMqttConnected(false));
    expect(disconnectedState.mqttConnected).toBe(false);
  });

  it('should handle setHttpReachable', () => {
    const nextState = connectivityReducer(initialState, setHttpReachable(true));
    expect(nextState.httpReachable).toBe(true);
    expect(nextState.mqttConnected).toBe(false);

    const unreachableState = connectivityReducer(nextState, setHttpReachable(false));
    expect(unreachableState.httpReachable).toBe(false);
  });
});
