# Discord Anonymous Feedback Bot

Bot Discord anonim modern dengan Slash Command, Modal Form, Embed, dan sistem quota.

---

## 🚀 Cara Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Konfigurasi Environment

Salin file `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Isi nilai di `.env`:

```env
DISCORD_TOKEN=token_bot_kamu
CLIENT_ID=client_id_bot_kamu
GUILD_ID=id_server_discord_kamu
FEEDBACK_CHANNEL_ID=id_channel_feedback
ADMIN_LOG_CHANNEL_ID=id_channel_log_admin
GOOGLE_SHEET_ID=id_google_sheets (opsional)
GOOGLE_SERVICE_EMAIL=email_service_account (opsional)
GOOGLE_PRIVATE_KEY=private_key_service_account (opsional)
```

> **Google Sheets bersifat opsional.** Bot tetap berjalan normal tanpa konfigurasi Sheets.

### 3. Daftarkan Slash Commands

```bash
npm run deploy
```

### 4. Jalankan Bot

```bash
npm start
```

Atau mode development (auto-restart):

```bash
npm run dev
```

---

## 📋 Fitur

| Fitur | Deskripsi |
|---|---|
| `/feedback` | Admin membuat panel feedback di channel |
| `/quota` | User melihat sisa quota harian |
| `/report <MSG-ID>` | User melaporkan pesan yang melanggar |
| Tombol Kirim | Membuka modal form anonim |
| Quota System | Maks 2 pesan/hari per user |
| Cooldown | 1 pesan tiap 5 menit |
| Toxic Filter | Blokir kata kasar, link, mention |
| Admin Log | Log lengkap di channel admin |
| Google Sheets | Logging otomatis ke spreadsheet |

---

## 📁 Struktur Folder

```
BotSaran/
├── commands/
│   ├── feedback.js       # Panel setup (admin)
│   ├── report.js         # Report pesan
│   └── quota.js          # Cek quota
├── interactions/
│   ├── buttons/
│   │   └── openFeedbackModal.js
│   └── modals/
│       └── feedbackModalSubmit.js
├── utils/
│   ├── sheets.js         # Google Sheets
│   ├── filter.js         # Filter konten
│   ├── logger.js         # Admin logger
│   └── quota.js          # Quota + cooldown
├── database/
│   ├── db.js             # SQLite init
│   └── quota.sqlite      # (auto-generated)
├── config/
│   └── config.json       # Konfigurasi
├── index.js              # Entry point
├── deploy-commands.js    # Deploy slash cmd
└── .env                  # Environment vars
```

---

## ⚙️ Cara Kerja

1. Admin jalankan `/feedback` di channel yang diinginkan
2. Bot menampilkan panel dengan tombol **📨 Kirim Pesan Anonim**
3. User menekan tombol → modal terbuka
4. User mengisi: **Target User**, **Kategori**, **Pesan**
5. Bot memvalidasi → filter toxic → cek quota & cooldown
6. Bot kirim pesan ke target via **DM** (fallback ke channel jika DM tertutup)
7. Bot log ke **SQLite**, **Google Sheets**, dan **Admin Channel**

---

## 🛡️ Keamanan

- Identitas pengirim **tidak terlihat** oleh penerima
- Bot **selalu menyimpan** identitas pengirim untuk audit
- Admin bisa lihat pengirim asli via `/report <ID>`
- Sistem blacklist tersedia di database

---

## 📊 Google Sheets Setup

1. Buka [Google Cloud Console](https://console.cloud.google.com)
2. Buat project baru
3. Aktifkan **Google Sheets API**
4. Buat **Service Account** → download JSON credentials
5. Salin `client_email` dan `private_key` ke `.env`
6. Share spreadsheet ke email service account
7. Buat sheet bernama **"Log"** di spreadsheet

---

## 🖥️ Deployment

### PM2 (Recommended)

```bash
npm install -g pm2
pm2 start index.js --name "botsaran"
pm2 save
pm2 startup
```

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
CMD ["node", "index.js"]
```
