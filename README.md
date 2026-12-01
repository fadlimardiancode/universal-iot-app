# 🏠 Universal IoT Home App

A modern smart home mobile application built with **React Native CLI (TypeScript)**, following **Clean Architecture** and **Atomic Design**, featuring real-time bi-directional synchronization via **MQTT (WebSocket)** and **HTTP**, local caching via **MMKV**, and a standalone **IoT Device Simulator**.

---

## 🔗 Deliverables & Quick Links

- 💻 **GitHub Repository:** [github.com/fadlimardiancode/universal-iot-app](https://github.com/fadlimardiancode/universal-iot-app)
- 🎥 **Demo Video (~14 min — Full Walkthrough):** [Watch Demo Video on Google Drive](https://drive.google.com/drive/folders/1gjIkMTReK8xP1tQjoqjmi-O5iDwJc1KS)
- 📊 **Architecture Slide:** [docs/architecture-slide.png](docs/architecture-slide.png) | [docs/architecture-slide.pdf](docs/architecture-slide.pdf)
- 📁 **Device Simulator:** [simulator/](simulator/)
- 📱 **Mobile Application:** [iot-application/](iot-application/)

---

## 📑 Table of Contents
- [Deliverables & Quick Links](#-deliverables--quick-links)
- [Features](#-features)
- [Stack Choice & Rationale](#-stack-choice--rationale)
- [What is Done, What Isn't, and Future Roadmap](#-what-is-done-what-isnt-and-future-roadmap)
- [Trade-offs & Assumptions](#-trade-offs--assumptions)
- [Architecture & Design Decisions](#-architecture--design-decisions)
- [Repository Structure](#-repository-structure)
- [Message Contract (MQTT & HTTP)](#-message-contract)
- [Quick Start Guide](#-quick-start-guide)
  - [1. Device Simulator & Mock Server](#1-device-simulator--mock-server)
  - [2. Mobile Application](#2-mobile-application)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [AI Coding Assistant Usage](#-ai-tools-usage)

---

## ✨ Features

- ✅ **Unified Device Model:** One consistent internal representation regardless of whether the physical device speaks MQTT, HTTP, or future protocols.
- ✅ **Protocol Adapters:** Full decoupling between UI and transport protocols via `IProtocolAdapter` (`MqttProtocolAdapter` with real-time topic subscriptions and `HttpProtocolAdapter` with 5s background polling).
- ✅ **All 3 Required Device Types:**
  - 💡 **Light:** Power on/off, brightness slider & presets (0 to 100%).
  - 🔌 **Smart Plug:** Power on/off control.
  - 🌡️ **Sensor:** Temperature and humidity telemetry (read-only).
  - *(Bonus extended types: Thermostat with temperature step adjustment & Security Camera with privacy mode).*
- ✅ **Device Management (CRUD):** Add device with protocol selection (MQTT broker URL & topic, or HTTP base URL), edit saved devices, and delete devices.
- ✅ **Live State Sync:** Device state changes triggered outside the app (via CLI simulator or REST) update the mobile UI in real time without manual refresh.
- ✅ **Offline Resilience & Persistence:** Synchronous persistence with MMKV ensures saved devices survive app restarts; automatic fallback to cached state when offline.
- ✅ **Graceful Error Handling:** Dedicated handling and user feedback for unreachable broker, wrong URL, device offline, and timeout.
- ✅ **Nice-to-Have Bonus Features:**
  - 🚪 **Rooms & Grouping:** Organize devices into rooms, filter dashboard by room.
  - 🌙 **Dark & Light Mode:** Seamless theming with Material Design 3 tokens and persistent theme selection.
  - ⏰ **Automations & Scheduling:** Local time-based scheduler running in the background with upcoming automation banner.

---

## 🛠️ Stack Choice & Rationale

**Selected Stack: React Native CLI (v0.88.1) + TypeScript (v6.0.3)**  
**Target Platform: iOS (macOS / iOS Simulator)** *(Android fully supported and configured)*

### Why React Native CLI (TypeScript)?
1. **True Protocol Agnosticism with TypeScript:** TypeScript's strict interfaces (`Device`, `IProtocolAdapter`, `IDeviceRepository`) enable compile-time verification that presentation layers never import or depend on networking or protocol-specific code.
2. **Native Performance & JSI Support:** Using React Native CLI (bare workflow) allows direct integration of high-performance C++ JSI libraries like `react-native-mmkv` for instantaneous, zero-latency synchronous storage without bridge serialization overhead.
3. **WebSockets for Mobile MQTT:** Mobile React Native provides standard browser-compatible WebSocket APIs, allowing `mqtt` (MQTT.js) to connect reliably over WebSocket (`ws://` / `wss://`) without needing unstable third-party native TCP socket wrappers.
4. **Comparison with Alternatives:**
   - **vs. Flutter (Dart):** While Flutter provides good UI consistency, TypeScript allows sharing types, contracts, and simulator logic between the Node.js simulator and the mobile app. React Native's ecosystem for MQTT over WebSocket and MMKV is mature and battle-tested.
   - **vs. Native (Swift / Kotlin):** Building natively in Swift or Kotlin would require duplicating business logic, state reducers, and protocol adapters twice if expanding across platforms. React Native CLI delivers near-native performance from a single, clean TypeScript codebase.
   - **vs. Expo Managed:** Expo managed workflow imposes restrictions on custom native modules and fine-grained network configurations. React Native CLI gives full control over CocoaPods, native entitlements, and build pipelines.

---

## 📊 What is Done, What Isn't, and Future Roadmap

### ✅ What is Done:
- [x] **Must-Have 1 — Device list:** Home screen displays all devices with name, type, online/offline status, and current state.
- [x] **Must-Have 2 — Add device:** Dynamic form to add devices with protocol selection (MQTT: broker URL & topic, HTTP: base URL).
- [x] **Must-Have 3 — 3 Device Types:** Light (on/off, brightness 0-100), Smart Plug (on/off), Sensor (temperature & humidity, read-only).
- [x] **Must-Have 4 — 2 Protocols:** MQTT and HTTP (REST) unified behind `IProtocolAdapter` abstraction.
- [x] **Must-Have 5 — Live state:** Real-time updates via MQTT topic subscriptions and HTTP background polling (5-second interval).
- [x] **Must-Have 6 — Persistence:** All devices and settings persist across app restarts using MMKV.
- [x] **Must-Have 7 — Error states:** Native alert dialogs, optimistic rollback, and real-time connection badges for unreachable broker, wrong URL, device offline, and timeout.
- [x] **Must-Have 8 — Tests:** 12 Jest test suites (45 tests) covering device model, protocol adapters, Redux slices, use cases, and UI components.
- [x] **Must-Have 9 — Edit & delete:** Full edit form and delete confirmation for saved devices.
- [x] **Nice-to-Haves:** Rooms/grouping, Dark mode with persistent theme, Automation rules scheduler.
- [x] **Simulator:** Node.js CLI simulator, Mosquitto broker config, and mock REST server under `/simulator`.
- [x] **Architecture Slide:** 1-page architecture diagram committed to `/docs`.

### ⏳ What Isn't Done (Intentionally Out of Scope per Brief):
- **Real Hardware / Firmware:** Devices are simulated via the `/simulator` CLI and mock server as instructed.
- **User Accounts / Cloud Authentication:** Explicitly excluded in brief ("No user accounts or login, no cloud backend").
- **Camera QR Code Scanner:** Provisioning uses the explicit UI form instead of camera-based QR scanning to avoid unnecessary camera permission friction during review.

### 🚀 Future Roadmap (With More Time):
1. **Third Protocol Adapters:** Implement a **BLE (Bluetooth Low Energy)** adapter using `react-native-ble-plx` and a **Matter / Thread** adapter using Matter.js.
2. **Camera Streaming:** Implement RTSP/WebRTC video feed streaming for security cameras using `react-native-webrtc`.
3. **End-to-End Automation Testing:** Add automated end-to-end testing with **Maestro** or **Detox** to verify multi-device interactions automatically.
4. **CI/CD Pipeline:** Configure GitHub Actions workflow to run `npx tsc --noEmit` and `npm test` automatically on every push and pull request.

---

## ⚖️ Trade-offs & Assumptions

1. **HTTP Polling (5s) vs Server-Sent Events (SSE) / WebSockets:**
   - *Decision:* Used 5-second polling interval for HTTP devices via `HttpProtocolAdapter`.
   - *Rationale:* The brief explicitly states *"Polling is fine for HTTP"*. Polling requires zero custom server streaming infrastructure, making the mock REST server (`json-server`) lightweight and simple to run anywhere.
2. **MQTT over WebSocket (`ws://localhost:9001`):**
   - *Decision:* Configured Mosquitto and Node.js broker to expose a WebSocket listener on port 9001 in addition to standard TCP port 1883.
   - *Rationale:* React Native executes in JavaScript environments where raw TCP sockets require native linked libraries with frequent platform incompatibilities. WebSocket transport operates seamlessly across iOS Simulator, Android Emulator, and web tooling with standard JavaScript `WebSocket` polyfills.
3. **MMKV Synchronous Storage vs AsyncStorage:**
   - *Decision:* Used `react-native-mmkv` for storage.
   - *Rationale:* Unlike asynchronous `AsyncStorage` which causes a visible blank or loading state on cold launch, MMKV provides instant synchronous reads during initial Redux state hydration.
4. **Optimistic UI Updates with Revert on Failure:**
   - *Decision:* Toggling a switch or adjusting brightness updates the Redux store immediately. If the protocol adapter fails to publish or reaches a timeout, the state reverts and a native alert dialog is displayed.
   - *Rationale:* Provides immediate physical responsiveness expected in smart home apps while maintaining eventual consistency with physical device state.

---

## 🏛️ Architecture & Design Decisions

### 1. Clean Architecture Layers
The codebase strictly decouples business rules from UI frameworks and network transports:
```
Presentation Layer (Atomic UI + Redux)
        │
        ▼ (invokes)
Domain Layer (Device Entity, IProtocolAdapter, IDeviceRepository) ◄── [CORE]
        ▲
        │ (implements)
Data Layer (DeviceRepositoryImpl, MqttProtocolAdapter, HttpProtocolAdapter)
        │
        ▼ (connects)
Infrastructure (Mosquitto / Aedes Broker, HTTP Server, MMKV Engine)
```

- **Domain Layer (`src/domain/`):** Pure TypeScript entities (`Device`, `Room`, `Automation`) and abstract interfaces. No dependencies on React, Redux, or network libraries.
- **Data Layer (`src/data/`):** Implements `IProtocolAdapter` (`MqttProtocolAdapter`, `HttpProtocolAdapter`), repository implementations (`DeviceRepositoryImpl`), and MMKV persistence.
- **Presentation Layer (`src/presentation/`):** Atomic UI components, Redux Toolkit slices, and screen navigation.

### 2. Atomic Design System
- **Atoms (`src/presentation/components/atoms/`):** `AppText`, `AppButton`, `AppSwitch`, `AppBadge`, `AppIcon`, `AppDivider`, `AppSkeleton`. Purely presentational, completely domain-agnostic.
- **Molecules (`src/presentation/components/molecules/`):** `DeviceToggleRow`, `BrightnessControl`, `TemperatureControl`, `RoomHeader`, `SummaryCard`, `FormField`, `StatusChip`, `AutomationRow`.
- **Organisms (`src/presentation/components/organisms/`):** `DeviceCard`, `DeviceList`, `RoomCard`, `RoomGrid`, `DashboardSummary`, `AutomationCard`, `AddDeviceForm`, `AddRoomForm`, `AppBottomTabBar`.
- **Templates (`src/presentation/components/templates/`):** Layouts without direct Redux imports (`DashboardTemplate`, `RoomListTemplate`, `RoomDetailTemplate`, `DeviceDetailTemplate`, `AutomationTemplate`, `SettingsTemplate`).
- **Screens (`src/presentation/screens/`):** Connects Redux state, actions, and use cases into templates.

---

## 📁 Repository Structure

```
UniversalIoT/
├── docs/                      # Architecture documentation & slide deliverables
│   ├── architecture-slide.png # 1920x1080 High-resolution architecture slide
│   ├── architecture-slide.pdf # PDF format architecture slide
│   └── architecture-slide.html# Source markup for architecture diagram
├── iot-application/           # React Native CLI Mobile App (v0.88.1, TypeScript 6.0)
│   ├── src/
│   │   ├── core/              # Theme tokens (Light/Dark), MMKV, AutomationScheduler
│   │   ├── domain/            # Entities, abstract repository & protocol contracts
│   │   ├── data/              # MqttProtocolAdapter, HttpProtocolAdapter, Repositories
│   │   └── presentation/      # Atomic UI components, Screens, Redux store slices
│   ├── __tests__/             # 12 Jest test suites (45 tests)
│   ├── App.tsx                # App root with Navigation & Lifecycle
│   └── package.json
├── simulator/                 # Standalone IoT Device Simulator (under /simulator)
│   ├── db.json                # Simulated device state database
│   ├── server.js              # REST API server (json-server + MQTT bridge)
│   ├── simulator.js           # Interactive CLI simulator to control devices
│   ├── broker.js              # Built-in Node.js Aedes MQTT broker
│   ├── docker-compose.yml     # Eclipse Mosquitto broker configuration
│   └── bruno/                 # Bruno API test collection
├── PLAN.md                    # Implementation plan & step-by-step checklist
├── Take-Home Test Universal IoT Home App.md     # Project Brief
└── README.md
```

---

## 📡 Message Contract

### MQTT Topics
| Topic | Direction | Payload Example | Description |
|---|---|---|---|
| `home/demo-iot-app/<deviceId>/state` | Device → App | `{"on": true, "brightness": 70}` | State change telemetry |
| `home/demo-iot-app/<deviceId>/set` | App → Device | `{"on": false}` | Set command from app |
| `home/demo-iot-app/<deviceId>/status` | Device → App | `"online"` / `"offline"` | Availability status (retained) |

### HTTP Endpoints
| Method | Endpoint | Request Body / Response | Description |
|---|---|---|---|
| `GET` | `/devices` | `Device[]` | List all devices |
| `GET` | `/devices/:id` | `Device` | Get single device state |
| `POST` | `/devices/:id/set` | `{"on": false}` | Update state & triggers MQTT sync |
| `GET` | `/rooms` | `Room[]` | List rooms |
| `GET` | `/automations` | `Automation[]` | List automation rules |

---

## 🚀 Quick Start Guide

### 1. Clone & Start Device Simulator / Mock Server

```bash
git clone https://github.com/fadlimardiancode/universal-iot-app.git
cd universal-iot-app/simulator
npm install

# Step 1: Start MQTT Broker (Choose Option A or Option B)
# Option A: Mosquitto via Docker (Port 1883 TCP & 9001 WebSocket)
docker compose up -d

# Option B: Built-in Node.js MQTT broker (if Docker is not installed)
npm run broker

# Step 2: Start Mock HTTP Server (Port 3001)
npm start

# Step 3 (Optional): Start daemon listener for 2-way MQTT -> db.json sync & periodic sensor ticks
node simulator.js daemon

# Step 4: In another terminal, control simulated devices via CLI:
node simulator.js list                       # List all simulated devices
node simulator.js toggle light-01            # Toggle light on/off
node simulator.js set light-01 brightness 80 # Set brightness to 80%
node simulator.js temp thermo-01 26.5        # Set thermostat/sensor temperature
node simulator.js status light-01 offline    # Simulate device going offline
node simulator.js status light-01 online     # Simulate device coming back online
```

### 2. Mobile Application

```bash
cd iot-application
npm install

# For iOS (macOS only)
cd ios && pod install && cd ..
npx react-native run-ios

# For Android
npx react-native run-android
```

---

## 🧪 Testing & Quality Assurance

The project includes 45/45 passing tests across 12 Jest suites covering domain contracts, protocol adapters, Redux slices, services, and atomic UI components:

```bash
cd iot-application

# Run TypeScript typecheck (0 errors)
npx tsc --noEmit

# Run all 12 Jest test suites (45 tests)
npm test
```

### Test Suites Overview:
- `__tests__/protocolAdapters.test.ts`: Unified protocol adapters (MQTT subscription & HTTP polling) and multi-protocol provisioning.
- `__tests__/usecases.test.ts`: Domain use cases business logic.
- `__tests__/deviceSlice.test.ts`: Device Redux slice, optimistic rollback, & MQTT payload reducer updates.
- `__tests__/connectivitySlice.test.ts`: MQTT & HTTP connectivity reachability state transitions.
- `__tests__/roomSlice.test.ts`: Room CRUD slice operations.
- `__tests__/automationSlice.test.ts`: Automation rule slice state.
- `__tests__/themeSlice.test.ts`: Dark/light mode theme toggling and persistence.
- `__tests__/automationScheduler.test.ts`: Timed execution and rule filtering.
- `__tests__/mqttService.test.ts`: MQTT connection, topic subscribe, and publish.
- `__tests__/components.test.tsx`: Atomic components rendering and interactions.
- `__tests__/atoms.test.tsx`: Pure presentational atoms.
- `__tests__/App.test.tsx`: Full app rendering with Navigation and Redux providers.

---

## 🤖 AI Tools Usage

In accordance with the test guidelines, this project was built with the assistance of **Antigravity AI (Google DeepMind)**:
- **Architecture & Scaffolding:** Clean Architecture directory setup, Atomic Design component hierarchy, and configuration files.
- **Boilerplate & TypeScript Typings:** Authoring strict TypeScript interfaces for domain entities, Redux Toolkit slices, and atomic component props.
- **Simulator & Mock Server:** Developing the `json-server` + MQTT bridge in `server.js` and interactive CLI device simulator in `simulator.js`.
- **Unit & Component Testing:** Authoring unit tests with Jest and `@testing-library/react-native`.
- **Diagram & Documentation:** Generating the 1920x1080 architecture slide and comprehensive technical documentation.
