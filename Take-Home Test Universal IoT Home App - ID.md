# Take-Home Test: Aplikasi Universal IoT Home

## Ringkasan (Overview)

Bangun sebuah aplikasi *mobile* sederhana yang memungkinkan pengguna menambahkan dan mengontrol perangkat *smart home*, terlepas dari protokol IoT apa yang digunakan oleh masing-masing perangkat. Anda memiliki waktu 7 hari kalender terhitung sejak Anda menerima *brief* ini.

Kami memperkirakan pengerjaan ini membutuhkan waktu sekitar 15 hingga 20 jam kerja terfokus. Mohon tidak menghabiskan waktu jauh melebihi batas tersebut. Aplikasi berukuran lebih kecil yang berjalan secara *end-to-end* serta berstruktur rapi jauh lebih baik daripada aplikasi besar yang hanya selesai separuh jalan.

Kami tidak mencari *polish* sekelas aplikasi produksi massal. Kami ingin melihat bagaimana Anda menyusun arsitektur aplikasi, bagaimana Anda merancang abstraksi, dan seberapa jelas Anda menjelaskan keputusan teknis yang Anda ambil.

---

## Permasalahan (The Problem)

Sebagian besar aplikasi *smart home* di pasaran (Smart Life, aplikasi OEM berbasis Tuya, dan sejenisnya) terikat pada *cloud* vendor tertentu. Sebuah lampu dari satu merek dan sebuah colokan (*plug*) dari merek lain seringkali memerlukan dua aplikasi berbeda.

Kami menginginkan satu aplikasi yang memperlakukan setiap perangkat dengan cara yang sama, apa pun protokol yang berjalan di baliknya. Dalam praktiknya, ini berarti harus ada **model perangkat umum (*common device model*)** di dalam aplikasi, ditambah **protokol adapter (*protocol adapters*)** yang menerjemahkan antara model umum tersebut dengan masing-masing protokol. Tampilan antarmuka (UI) hanya boleh berkomunikasi dengan model umum tersebut, tidak boleh berinteraksi langsung dengan MQTT atau HTTP.

Tidak diperlukan perangkat keras (*hardware*) fisik nyata. Anda akan melakukan simulasi perangkat (lihat panduan teknis).

---

## Persyaratan (Requirements)

### Wajib Ada (Must Have)

1. **Daftar Perangkat (*Device List*):** Layar utama menampilkan setiap perangkat yang tersimpan lengkap dengan nama, tipe, status *online* atau *offline*, serta status/nilai terkini (contoh: "On, 70%" atau "26.5 °C").
2. **Tambah Perangkat (*Add Device*):** Formulir di mana pengguna memasukkan nama, memilih tipe perangkat, memilih protokol, dan mengisi detail koneksi untuk protokol tersebut (*broker URL* dan *topic* untuk MQTT, *base URL* untuk HTTP).
3. **Tiga Tipe Perangkat (*Three Device Types*):**
   - **Lampu (*Light*):** *on/off* dan tingkat kecerahan/*brightness* (0 sampai 100).
   - **Steker Pintar (*Smart Plug*):** *on/off*.
   - **Sensor:** suhu (*temperature*) dan kelembapan (*humidity*), bersifat *read-only*.
4. **Dua Protokol:** MQTT dan HTTP (REST), keduanya berada di balik abstraksi yang sama. Menambahkan protokol ketiga nantinya tidak boleh memerlukan perubahan pada layar UI mana pun.
5. **State Real-Time (*Live State*):** Ketika kondisi perangkat berubah dari sisi perangkat itu sendiri, aplikasi langsung menampilkannya tanpa perlu melakukan *refresh* manual. MQTT harus menggunakan *subscription*. Metode *polling* diperbolehkan untuk HTTP.
6. **Persistensi Data (*Persistence*):** Perangkat yang telah disimpan tetap ada meskipun aplikasi di-*restart*.
7. **Kondisi Error (*Error States*):** *Broker* tidak terjangkau, URL salah, perangkat *offline*, dan *request timeout* masing-masing menampilkan pesan yang jelas dan informatif. Aplikasi tidak boleh *crash* atau *hang/freeze*.
8. **Pengujian (*Tests*):** *Unit test* untuk model perangkat (*device model*) dan setidaknya untuk satu *protocol adapter* (menggunakan *mock transport* diperbolehkan).
9. **Edit dan Hapus Perangkat:** Dapat mengubah nama/data dan menghapus perangkat yang tersimpan.

---

### Nilai Tambah (Nice to Have — Opsional, pilih yang mana saja)

- Ruangan atau pengelompokan (*Rooms or grouping*)
- Skenario otomatisasi/aksi sederhana (*scene*), misalnya "All off" (Matikan Semua)
- Protokol ketiga, seperti BLE atau WebSocket
- Tambah perangkat via pemindaian kode QR yang memuat konfigurasinya
- Mode Gelap (*Dark mode*)
- Integrasi CI (*Continuous Integration*) yang menjalankan *unit test* pada setiap *push*

> *Catatan: Tidak satu pun dari fitur opsional di atas dapat menggantikan kriteria "Must Have" yang belum selesai. Selesaikan daftar "Must Have" terlebih dahulu.*

---

## Di Luar Cakupan (Out of Scope)

Perangkat keras fisik nyata, pembuatan *firmware*, akun pengguna atau sistem *login*, *backend cloud* milik Anda sendiri, dan keamanan sekelas produksi (*production-grade security*). **Jangan membuat hal-hal ini.**

---

## Panduan Teknis (Technical Guidance)

- **Tech Stack:** Gunakan teknologi yang paling membuat Anda produktif: Flutter, React Native, Kotlin, atau Swift. Jelaskan di dalam README mengapa Anda memilih *stack* tersebut. Aplikasi hanya perlu berjalan di satu platform (Android atau iOS). Sebutkan platform mana yang didukung.
- **Library:** Gunakan *library* yang sudah ada untuk MQTT, HTTP, penyimpanan lokal (*storage*), dan *state management*. Menulis *client* MQTT dari nol bukan tujuan dari tes ini.
- **Simulasi Perangkat (*Simulating Devices*):** Sediakan simulator perangkat sederhana di dalam repositori pada direktori `/simulator`, sehingga kami dapat menjalankan demonya sendiri. Bahasa pemrograman apa pun diperbolehkan.
  - **MQTT:** Jalankan Mosquitto secara lokal dengan Docker, atau gunakan *public test broker* seperti `test.mosquitto.org`. *Public broker* terbuka untuk siapa saja, jadi gunakan prefix topik (*topic prefix*) yang unik dan jangan mengirimkan data pribadi/sensitif.
  - **HTTP:** Sebuah *mock server* sederhana (skrip singkat Node.js, Python, Go, atau `json-server`) yang menyimpan state perangkat dan memungkinkan Anda mengubahnya.
  - Simulator harus memungkinkan kami mengubah status perangkat dari luar aplikasi (misalnya menyalakan steker/plug), sehingga kami dapat melihat aplikasi memperbarui tampilannya secara *live*.

### Rekomendasi Kontrak Pesan (Suggested Message Contract)
Anda dapat menggunakan format ini, atau merancang format Anda sendiri asalkan didokumentasikan:

```
MQTT
home/<deviceId>/state    device -> app    {"on": true, "brightness": 70}
home/<deviceId>/set      app -> device    {"on": false}
home/<deviceId>/status   device -> app    "online" | "offline" (retained)

HTTP
GET  /devices/<deviceId>     -> {"on": true, "brightness": 70}
POST /devices/<deviceId>/set <- {"on": false}

Sensor state
{"temperature": 26.5, "humidity": 61}
```

- **Alat Bantu AI (*AI Tools*):** Anda diperbolehkan menggunakan asisten *coding* berbasis AI. Jelaskan di dalam README untuk apa saja Anda memanfaatkannya.

---

## Yang Harus Dikumpulkan (Deliverables)

Kirimkan kepada kami tiga hal berikut. Cantumkan tautan video demo dan *slide* arsitektur di dalam file README juga:

### 1. Repositori GitHub Publik
- Kode sumber untuk aplikasi dan simulator perangkat.
- *Unit test*, beserta perintah terminal untuk menjalankannya.
- Riwayat *commit* (*commit history*) yang memperlihatkan alur perkembangan pekerjaan Anda secara bertahap. Mohon tidak mengunggah seluruh kode hanya dalam satu *commit* di akhir.
- File **README** yang mencakup:
  - Panduan langkah demi langkah cara menjalankan aplikasi dan simulator dari *clone* repositori baru.
  - Pilihan *stack* Anda dan alasannya.
  - Apa yang sudah selesai, apa yang belum selesai, dan apa yang akan Anda lakukan selanjutnya jika memiliki waktu lebih banyak.
  - *Trade-off* (kompromi desain) dan asumsi yang Anda buat.
  - Cara Anda menggunakan *tool* AI, jika ada.

### 2. Video Demo (3 hingga 5 menit)
Rekaman layar (*screen recording*) saat aplikasi sedang berjalan, disertai suara narasi Anda atau teks keterangan pada layar (*captions*). Unggah sebagai video *unlisted* di YouTube, video Loom, atau tautan Google Drive yang dapat diakses oleh siapa saja. Tunjukkan minimal:
1. Menambahkan satu perangkat MQTT dan satu perangkat HTTP.
2. Mengontrol lampu (*light*) dan steker pintar (*plug*) dari aplikasi.
3. Mengubah status perangkat dari simulator dan aplikasi terbarui secara *real-time/live*.
4. Minimal satu skenario kondisi *error*, misalnya *broker* yang tidak dapat dihubungi.

### 3. Satu Slide Arsitektur (One Architecture Slide)
Satu slide presentasi dalam format PDF atau gambar PNG, dan juga disimpan di folder `/docs` pada repositori. Buat secara *high-level* dan fokus pada aplikasi saja. Slide harus menunjukkan:
- Lapisan utama aplikasi (misalnya: UI, *state management*, model perangkat, *protocol adapters*, *storage*) dan bagaimana ketergantungan antar-lapisannya.
- Alur data untuk perintah (*command*): pengguna menekan tombol *toggle*, dan pesan terkirim sampai ke perangkat.
- Alur data untuk pembaruan status (*state update*): perangkat berubah kondisinya, dan layar merefleksikan perubahan tersebut.
- Gunakan diagram visual, bukan paragraf teks panjang. Gambar sketsa tangan yang difoto juga diperbolehkan asalkan dapat dibaca dengan jelas.

---

## Pengumpulan dan Peraturan (Submission and Rules)

- **Batas Waktu (Deadline):** 7 hari kalender setelah Anda menerima *brief* ini, maksimal pukul **23:59 WIB**.
- **Cara Pengumpulan:** Balas email yang melampirkan *brief* ini dengan menyertakan tautan repositori GitHub Anda. Tautan video demo dan slide arsitektur harus tercantum di dalam README.
- **Orisinalitas Karya:** Kode harus ditulis oleh Anda sendiri. Penggunaan *library open-source* dan asisten AI diperbolehkan seperti yang dijelaskan di atas. Meniru atau menyalin proyek milik orang lain dilarang keras.
- Pastikan repositori GitHub tetap berstatus **publik** sampai proses rekrutmen selesai.

---

## Tanya Jawab (FAQ)

- **Apakah saya butuh perangkat pintar fisik nyata?**
  Tidak. Simulator perangkat adalah perangkat Anda.
- **Apakah saya harus mendukung Android dan iOS sekaligus?**
  Tidak. Cukup pilih salah satu platform saja.
- **Bolehkah saya menggunakan format pesan yang berbeda dari yang disarankan?**
  Boleh. Cukup dokumentasikan format yang Anda gunakan di dalam README.
- **Waktu saya habis sebelum semua selesai, apakah saya tetap harus mengumpulkannya?**
  Ya. Kumpulkan apa yang sudah Anda selesaikan, dan jelaskan di dalam README bagian mana yang belum selesai serta bagaimana rencana Anda menyelesaikannya.
