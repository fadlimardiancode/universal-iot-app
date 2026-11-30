## Take-Home Test: Universal IoT Home App

## Overview

Build a small mobile app that lets a user add and control smart home devices, no matter which IoT protocol each device speaks. You have 7 calendar days from the day you receive this brief.

We expect this to take around 15 to 20 hours of focused work. Please don't spend much more than that. A smaller app that works end to end and is cleanly structured beats a big one that is half finished.

We are not looking for production polish. We want to see how you structure an app, how you think about abstraction, and how clearly you explain your decisions.

## The problem

Most smart home apps on the market (Smart Life, Tuya-based OEM apps, and similar) are tied to one vendor's cloud. A lamp from one brand and a plug from another often need two different apps.

We want one app that treats every device the same way, whatever protocol sits underneath. In practice that means a common device model in the app, plus protocol adapters that translate between that model and each protocol. The UI should only ever talk to the common model, never to MQTT or HTTP directly.

No real hardware is needed. You will simulate the devices (see Technical guidance).

## Requirements

## Must have

- 1. Device list. The home screen shows every saved device with its name, type, online or offline status, and current state (for example "On, 70%" or "26.5 °C").

- 2. Add device. A form where the user enters a name, picks a type, picks a protocol, and fills in the connection details for that protocol (broker URL and topic for MQTT, base URL for HTTP).

## 3. Three device types:

- Light: on/off and brightness (0 to 100)

- Smart plug: on/off

- Sensor: temperature and humidity, read only


- 4. Two protocols: MQTT and HTTP (REST), both behind the same abstraction. Adding a third protocol later should not require changes to any screen.

- 5. Live state. When a device's state changes on the device side, the app shows it without a manual refresh. MQTT should use a subscription. Polling is fine for HTTP.

- 6. Persistence. Saved devices survive an app restart.

- 7. Error states. Unreachable broker, wrong URL, device offline, and request timeout each show a clear message. The app must not crash or hang.

- 8. Tests. Unit tests for the device model and at least one protocol adapter (a mocked transport is fine).

- 9. Edit and delete a saved device.

## Nice to have (optional, pick any)

- Rooms or grouping

- A simple scene, e.g. "All off"

- A third protocol, such as BLE or WebSocket

- Add a device by scanning a QR code that holds its config

- Dark mode

- CI that runs your tests on every push

None of these replace a missing must-have. Finish the list above first.

## Out of scope

Real hardware, firmware, user accounts or login, a cloud backend of your own, and production-grade security. Don't build these.

## Technical guidance

Stack. Use whatever you are most productive in: Flutter, React Native, Kotlin, or Swift. Tell us in the README why you picked it. The app only needs to run on one platform (Android or iOS). Say which one.

Libraries. Use existing libraries for MQTT, HTTP, storage and state management. Writing an MQTT client from scratch is not the point of this test.

Simulating devices. Put a small device simulator in the repo, under /simulator , so we can run your demo ourselves. Any language is fine.

- MQTT: run Mosquitto locally with Docker, or use a public test broker such as test.mosquitto.org . Public brokers are open to anyone, so use a unique topic prefix and don't send anything private.


- HTTP: a small mock server (a short Node, Python or Go script, or json-server ) that holds device state and lets you change it.

The simulator should let us change a device's state from outside the app (for example, flip a plug on), so we can watch the app update live.

Suggested message contract. You can use this, or design your own and document it.

```
MQTT
home/<deviceId>/state device -> app {"on": true, "brightness": 70}
home/<deviceId>/set app -> device {"on": false}
home/<deviceId>/status device -> app "online" | "offline" (retained)
HTTP
GET /devices/<deviceId> -> {"on": true, "brightness": 70}
POST /devices/<deviceId>/set <- {"on": false}
Sensor state
{"temperature": 26.5, "humidity": 61}
```

AI tools. You may use AI coding assistants. Say in the README what you used them for.

## Deliverables

Send us three things. Put the links to the video and the slide in the README too.

## 1. Public GitHub repository

- Source code for the app and the simulator

- Unit tests, with the command to run them

- Commit history that shows how the work progressed. Please don't push everything as one commit at the end.

- A README that covers:

- How to run the app and the simulator, step by step, from a fresh clone

- Your stack choice and why

- What is done, what isn't, and what you would do next with more time

- Trade-offs and assumptions you made

- How you used AI tools, if at all

## 2. Demo video (3 to 5 minutes)

A screen recording of the app running, with your voice or on-screen captions. Upload it as an unlisted YouTube video, a Loom, or a Google Drive link anyone can open. Show at least:


- 1. Adding one MQTT device and one HTTP device

- 2. Controlling a light and a plug from the app

- 3. Changing a device's state from the simulator and the app updating live

- 4. At least one error case, such as a broker that can't be reached

## 3. One architecture slide

One slide, as PDF or PNG, also committed to /docs in the repo. Keep it high level and about the app only. It should show:

- The main layers of the app (for example UI, state, device model, protocol adapters, storage) and how they depend on each other

- The data flow for a command: user taps a toggle, and the message reaches the device

- The data flow for a state update: the device changes, and the screen reflects it

Use a diagram, not paragraphs of text. Hand-drawn and photographed is fine if it is readable.

## Submission and rules

- Deadline: 7 calendar days after you receive this brief, by 23:59 WIB.

- How to submit: reply to the email this brief came with, containing the repo link. The video and slide links should be in the README.

- Your own work: the code must be written by you. Libraries and AI assistants are fine, as described above. Copying someone else's project is not.

- Keep the repo public until the hiring process is finished.

## FAQ

Do I need a real smart device? No. The simulator is your device.

Do I need to support both Android and iOS? No. One platform is enough.

Can I use a different message format than the suggested one? Yes. Just document it in the README.

I ran out of time. Should I still submit? Yes. Submit what you have and explain in the README what's missing and how you would finish it.
