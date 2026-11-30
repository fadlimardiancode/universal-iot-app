const { Aedes } = require('aedes');
const net = require('net');
const http = require('http');
const ws = require('ws');

const TCP_PORT = process.env.MQTT_TCP_PORT || 1883;
const WS_PORT = process.env.MQTT_WS_PORT || 9001;

async function startBroker() {
  const broker = await Aedes.createBroker();

  // 1. TCP Server for standard MQTT (used by Node.js CLI & server.js)
  const tcpServer = net.createServer(broker.handle);
  tcpServer.listen(TCP_PORT, () => {
    console.log(`[Node MQTT Broker] TCP Server listening on port ${TCP_PORT}`);
  });

  // 2. WebSocket Server for browser / React Native MQTT
  const httpServer = http.createServer();
  const wsServer = new ws.Server({ server: httpServer });

  wsServer.on('connection', (socket) => {
    const stream = ws.createWebSocketStream(socket);
    broker.handle(stream);
  });

  httpServer.listen(WS_PORT, () => {
    console.log(`[Node MQTT Broker] WebSocket Server listening on ws://localhost:${WS_PORT}`);
    console.log(`======================================================`);
    console.log(` Broker is READY. Both TCP and WebSockets active!`);
    console.log(` - Mobile App connects via: ws://localhost:${WS_PORT}`);
    console.log(` - CLI / Simulator connects via: mqtt://127.0.0.1:${TCP_PORT}`);
    console.log(`======================================================\n`);
  });

  // Client events
  broker.on('client', (client) => {
    console.log(`[Broker] Client connected: ${client ? client.id : 'unknown'}`);
  });

  broker.on('clientDisconnect', (client) => {
    console.log(`[Broker] Client disconnected: ${client ? client.id : 'unknown'}`);
  });

  broker.on('publish', (packet, client) => {
    if (client) {
      console.log(`[Broker] Message on "${packet.topic}" from ${client.id}`);
    }
  });

  const cleanup = () => {
    console.log('\n[Broker] Shutting down...');
    broker.close(() => {
      tcpServer.close();
      httpServer.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

startBroker().catch((err) => {
  console.error('[Node MQTT Broker] Failed to start:', err);
  process.exit(1);
});
