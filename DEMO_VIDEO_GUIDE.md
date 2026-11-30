# 🎬 Panduan Rekaman Demo Video (3–5 Menit)
## Universal IoT Home App Take-Home Deliverable

Dokumen ini berisi panduan langkah-demi-langkah, skrip narasi, dan perintah terminal siap pakai untuk merekam **Demo Video (3–5 menit)** sesuai kriteria wajib pada section **Deliverables** lembar tes.

---

## 📋 Checklist Persiapan Sebelum Merekam

Pastikan hal-hal berikut sudah berjalan sebelum menekan tombol *Record*:

1. **Simulator & Server Berjalan:**
   ```bash
   cd /Users/user2/Documents/UniversalIoT/simulator

   # Jalankan broker Mosquitto (atau gunakan npm run broker)
   docker compose up -d

   # Jalankan mock REST server
   npm start
   ```

2. **Aplikasi Mobile Berjalan:**
   ```bash
   cd /Users/user2/Documents/UniversalIoT/iot-application
   npx react-native run-ios
   # (atau npx react-native run-android)
   ```

3. **Tata Letak Layar (Split Screen):**
   - **Sisi Kiri:** Emulator / Simulator HP (iOS Simulator / Android Emulator).
   - **Sisi Kanan:** Terminal untuk menjalankan perintah CLI simulator (`node simulator.js ...`).
4. **Alat Perekam Layar:**
   - Gunakan **QuickTime Player** (macOS: `Cmd + Shift + 5` $\rightarrow$ Record Selected Portion) atau **Loom** / **OBS**.
   - Siapkan mikrofon jika ingin menggunakan suara langsung, atau gunakan on-screen captions saat mengedit.

---

## ⏱️ Timeline & Alur Skenario Rekaman (3–5 Menit)

```
00:00 ─── Intro & Overview (30s)
00:30 ─── Skenario 1: Menambahkan 1 Device MQTT & 1 Device HTTP (60s)
01:30 ─── Skenario 2: Mengontrol Lampu & Smart Plug dari App (60s)
02:30 ─── Skenario 3: Perubahan State dari Simulator & Live Sync (60s)
03:30 ─── Skenario 4: Simulasi Error State (Broker Unreachable) (45s)
04:15 ─── Skenario Bonus & Penutup: Dark Mode & Persistence (45s)
```

---

## 🎯 Detail Skenario & Skrip Per Menit

### 1. Intro & Overview Singkat (00:00 - 00:30)
- **Aksi Layar:** Tampilkan halaman utama (**Dashboard / Home**) aplikasi. Scroll perlahan ke bawah untuk menunjukkan daftar ruangan dan perangkat yang sudah ada.
- **Contoh Narasi / Caption:**
  > *"Halo, ini adalah demo Universal IoT Home App. Aplikasi ini dibangun dengan React Native CLI dan Clean Architecture, menghubungkan berbagai perangkat IoT dengan protokol berbeda seperti MQTT dan HTTP di bawah satu model perangkat yang seragam."*

---

### 2. Skenario 1: Menambahkan 1 Device MQTT & 1 Device HTTP (00:30 - 01:30)
*(Wajib dari Brief: "Adding one MQTT device and one HTTP device")*

#### A. Tambah Device MQTT:
1. Tap tombol **+ (Add Device)** di pojok kanan atas atau tombol tambah perangkat.
2. Isi formulir:
   - **Device Name:** `Office Desk Light`
   - **Device Type:** Pilih `Light`
   - **Protocol:** Pilih `MQTT`
   - **Broker URL:** `ws://localhost:9001` (default)
   - **Topic:** `home/demo-iot-app/light-office`
3. Tap **Add Device / Save**.
4. Perangkat baru `Office Desk Light` langsung muncul di daftar dengan badge **MQTT** dan status **ONLINE**.

#### B. Tambah Device HTTP:
1. Tap kembali tombol **+ (Add Device)**.
2. Isi formulir:
   - **Device Name:** `Kitchen Coffee Maker`
   - **Device Type:** Pilih `Smart Plug`
   - **Protocol:** Pilih `HTTP`
   - **Base URL:** `http://localhost:3000`
3. Tap **Add Device / Save**.
4. Perangkat baru `Kitchen Coffee Maker` langsung muncul di daftar dengan badge **HTTP** dan status **ONLINE**.

- **Contoh Narasi / Caption:**
  > *"Pertama, kita menambahkan dua perangkat dengan protokol berbeda: satu lampu berbasis MQTT dan satu smart plug berbasis HTTP REST API. Keduanya berhasil tersimpan dan langsung muncul di antarmuka tanpa membedakan cara pengguna berinteraksi."*

---

### 3. Skenario 2: Mengontrol Lampu & Smart Plug dari Aplikasi (01:30 - 02:30)
*(Wajib dari Brief: "Controlling a light and a plug from the app")*

1. **Kontrol Smart Plug:**
   - Cari perangkat **Smart Plug** (misal `Living Room Plug` atau yang baru saja dibuat).
   - Tap tombol **Switch Toggle** untuk menyalakannya (ON). Perhatikan badge berubah menjadi *Turned On*.
   - Tap kembali untuk mematikannya (OFF).
2. **Kontrol Smart Light & Brightness:**
   - Cari perangkat **Light** (misal `Living Room Light`).
   - Tap switch untuk menyalakan lampu.
   - Buka kartu detail lampu untuk menampilkan slider brightness:
     - Geser brightness slider ke **80%** (atau tap preset 25%, 50%, 75%, 100%).
     - Tunjukkan bahwa nilai persentase kecerahan ter-update secara instan.
3. **Lihat Log Terminal (Opsional tapi impresif):**
   - Tunjukkan di terminal simulator bahwa server menerima request `POST /devices/:id/set` atau pesan MQTT `home/.../set`.

- **Contoh Narasi / Caption:**
  > *"Kedua, kita mengontrol perangkat langsung dari aplikasi. Switch toggle pada Smart Plug merespons secara instan dengan optimistic UI. Begitu juga dengan pengaturan kecerahan lampu dari 0 hingga 100% yang mengirimkan payload terstandarisasi."*

---

### 4. Skenario 3: Perubahan State dari Simulator & Live Sync (02:30 - 03:30)
*(Wajib dari Brief: "Changing a device's state from the simulator and the app updating live")*

Posisikan terminal di samping emulator sehingga kedua jendela terlihat jelas dalam rekaman.

Jalankan perintah berikut satu per satu di terminal:

```bash
cd simulator

# 1. Ubah state lampu dari luar aplikasi via CLI
node simulator.js toggle light-01
```
👀 *Tunjukkan bahwa switch 'Living Room Light' di HP langsung berubah ON/OFF otomatis tanpa reload!*

```bash
# 2. Ubah tingkat brightness lampu
node simulator.js brightness light-01 95
```
👀 *Tunjukkan persentase brightness langsung berubah menjadi 95% di layar HP.*

```bash
# 3. Ubah pembacaan sensor suhu & kelembaban
node simulator.js sensor sensor-01 29.5 75
```
👀 *Tunjukkan nilai sensor suhu dan kelembaban langsung ter-update di layar HP.*

- **Contoh Narasi / Caption:**
  > *"Ketiga, kita menguji sinkronisasi dua arah. Saat perangkat mengubah statusnya sendiri di sisi simulator—misalnya lampu dinyalakan secara manual atau sensor membaca suhu baru 29.5°C—aplikasi langsung menerima pembaruan secara real-time via MQTT subscription dan HTTP background polling tanpa perlu refresh manual."*

---

### 5. Skenario 4: Error State Handling (03:30 - 04:15)
*(Wajib dari Brief: "At least one error case, such as a broker that can't be reached")*

1. **Matikan Broker MQTT Sementara:**
   Di terminal simulator, hentikan broker:
   ```bash
   # Jika menggunakan Docker:
   docker compose stop

   # Jika menggunakan node broker:
   # Tekan Ctrl + C pada terminal yang menjalankan broker
   ```
2. **Lihat Respons Aplikasi:**
   - Kembali ke aplikasi HP.
   - Perhatikan badge status konektivitas di header berubah menjadi **MQTT Disconnected / Reconnecting** (warna merah/oranye).
   - Coba tap toggle switch pada perangkat MQTT:
     - Aplikasi menampilkan banner pesan error yang ramah pengguna (*"Broker unreachable"* / *"Connection timeout"*).
     - Aplikasi **tidak mengalami freeze ataupun force close (crash)**.
3. **Nyalakan Kembali Broker:**
   ```bash
   docker compose start
   ```
   - Aplikasi otomatis menyambung kembali (*auto-reconnect*) dan badge kembali hijau **MQTT Live**.

- **Contoh Narasi / Caption:**
  > *"Keempat, kita menguji skenario error saat MQTT broker terputus. Aplikasi mendeteksi hilangnya koneksi secara graceful, menampilkan status banner yang jelas, dan tidak crash. Begitu broker kembali aktif, aplikasi melakukan auto-reconnection secara mulus."*

---

### 6. Skenario Bonus & Penutup (04:15 - 05:00)
*(Opsional: Menunjukkan polish & nilai tambah)*

1. **Dark Mode & Light Mode:**
   - Buka tab **Settings**, tap switch **Dark Mode**. Tunjukkan seluruh palet warna beralih ke dark theme dengan kontras tinggi.
2. **Persistence (Tahan Restart):**
   - Tutup aplikasi sepenuhnya (Swipe up kill dari task switcher).
   - Buka kembali aplikasi.
   - Tunjukkan semua perangkat yang tadi ditambahkan masih tersimpan rapi berkat penyimpanan sinkron **MMKV**.
3. **Closing Statement:**
  > *"Seluruh arsitektur, clean layer decoupling, dan hasil pengujian 11 test suites terdokumentasi lengkap di README dan slide arsitektur pada folder /docs. Terima kasih!"*

---

## 📤 Langkah Setelah Selesai Merekam

1. **Cek Durasi:** Pastikan durasi video berada di rentang **3 hingga 5 menit**.
2. **Upload Video:**
   - **YouTube (Disarankan):** Upload dengan visibilitas **Unlisted** (tidak publik, hanya yang memiliki link yang bisa menonton).
   - **Atau Google Drive:** Pastikan permission diset ke *"Anyone with the link can view"*.
   - **Atau Loom:** Salin link share video.
3. **Perbarui Link di `README.md`:**
   Buka file [README.md](file:///Users/user2/Documents/UniversalIoT/README.md#L9) dan ganti link placeholder:
   ```markdown
   - 🎥 **Demo Video (3–5 min):** [Watch Demo Video](https://youtu.be/LINK_VIDEO_ANDA)
   ```
4. **Komit & Push:**
   ```bash
   git add README.md DEMO_VIDEO_GUIDE.md
   git commit -m "docs: add demo video link and recording guide"
   git push origin main
   ```
