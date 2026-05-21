# Discord Anonymous Feedback Bot (Modern UI Version)

## Konsep Utama

Bot Discord anonim modern menggunakan:

- Slash Command
- Discord Button
- Discord Modal Form
- Discord Embed
- Select Menu
- Google Sheets Logging
- SQLite Quota System

Tujuan utama:

```text
User -> membuka form anonim -> submit pesan -> bot menyampaikan ke target
```

Tanpa memperlihatkan identitas pengirim ke user biasa.

---

# User Experience Flow

## Flow Modern

```text
1. User menekan tombol "Kirim Pesan"
2. Discord Modal terbuka
3. User mengisi form
4. Bot memvalidasi pesan
5. Bot mengirim embed anonim
6. Bot menyimpan log internal
```

---

# Discord Components

## Component yang Digunakan

| Feature | Discord Component |
|---|---|
| Form popup | Modal |
| Tombol interaksi | Button |
| Pilihan kategori | Select Menu |
| Tampilan pesan | Embed |
| Command | Slash Command |

---

# UI Channel Utama

## Channel Feedback

Bot mengirim panel utama:

```text
┌────────────────────────────┐
│ Anonymous Feedback System  │
│                            │
│ Kirim pesan anonim untuk   │
│ member server lainnya.     │
│                            │
│ [ Kirim Pesan Anonim ]     │
└────────────────────────────┘
```

Menggunakan:

- Embed
- Button

---

# Button Interaction

## Tombol

```text
[ Kirim Pesan Anonim ]
```

Ketika ditekan:

- membuka Discord Modal

---

# Modal Form

## Form Input

### Field

| Field | Type |
|---|---|
| Target User | Text Input |
| Kategori | Dropdown |
| Pesan | Paragraph Text |

---

# Tampilan Modal

```text
┌─────────────────────────┐
│ Kirim Pesan Anonim      │
├─────────────────────────┤
│ Target User             │
│ @Budi                   │
├─────────────────────────┤
│ Kategori                │
│ [ Kritik ▼ ]            │
├─────────────────────────┤
│ Pesan                   │
│ _____________________   │
│ _____________________   │
│ _____________________   │
├─────────────────────────┤
│       [ Submit ]        │
└─────────────────────────┘
```

---

# Kategori Pesan

## Available Categories

- Kritik
- Saran
- Pujian
- Apresiasi

---

# Embed Delivery

## Pesan ke User Target

Bot mengirim embed:

```text
╔════════════════════╗
📩 Anonymous Message
╚════════════════════╝

Kategori:
💡 Kritik

Pesan:
"Kurangi toxic saat bermain"

Message ID:
MSG-1044
```

---

# Anonymous System

## Untuk User

User biasa:

- tidak dapat melihat pengirim
- hanya melihat isi pesan

---

## Untuk Admin

Admin dapat melihat:

- sender_id
- sender_username
- target_user
- isi pesan
- waktu pengiriman

melalui:

- Google Sheets
- Admin log channel

---

# Quota System

## Daily Quota

Setiap user:

- maksimal 2 pesan per hari

Jika quota habis:

```text
Kamu sudah menggunakan 2/2 quota hari ini.
Silakan coba lagi besok.
```

---

# Cooldown System

## Anti Spam

Cooldown:

- 1 pesan tiap 5 menit

Jika cooldown aktif:

```text
Tunggu beberapa menit sebelum mengirim pesan lagi.
```

---

# Validation Rules

| Rule | Limit |
|---|---|
| Max quota | 2 per hari |
| Cooldown | 5 menit |
| Max karakter | 300 |
| Link | Tidak diperbolehkan |
| Mention | Tidak diperbolehkan |
| Empty message | Tidak diperbolehkan |

---

# Toxic Filter

## Filter yang Harus Dicek

- toxic words
- hate speech
- phishing links
- spam links
- @everyone
- @here

Jika melanggar:

```text
Pesan mengandung kata yang tidak diperbolehkan.
```

---

# Report System

## Report Anonymous Message

User target dapat melakukan report.

Contoh:

```bash
/report MSG-1044
```

Admin dapat melihat pengirim asli dari database log.

---

# Database System

## SQLite

Digunakan untuk:

- quota
- cooldown
- blacklist
- statistics

---

# Table Structure

## user_quota

| Column | Type |
|---|---|
| user_id | TEXT |
| date | TEXT |
| used_count | INTEGER |
| last_message_at | TEXT |

---

# Google Sheets Logging

## Semua Aktivitas Disimpan

| Timestamp | Sender ID | Sender Name | Target ID | Target Name | Category | Message | Status |
|---|---|---|---|---|---|---|---|

---

# Contoh Log

| 2026-05-21 10:22 | 123456 | Arga | 987654 | Budi | Kritik | Kurangi toxic | delivered |

---

# Admin Log Channel

## Internal Moderator Log

Bot mengirim log internal:

```text
Sender:
Arga#1234

Target:
Budi#8899

Kategori:
Kritik

Isi:
"Kurangi toxic saat bermain"
```

---

# Folder Structure

```text
project-root/
│
├── commands/
│   ├── feedback.js
│   ├── report.js
│   └── quota.js
│
├── interactions/
│   ├── buttons/
│   ├── modals/
│   └── selectMenus/
│
├── utils/
│   ├── sheets.js
│   ├── cooldown.js
│   ├── filter.js
│   ├── logger.js
│   └── quota.js
│
├── database/
│   └── quota.sqlite
│
├── config/
│   └── config.json
│
├── index.js
├── package.json
└── .env
```

---

# Discord.js Components

## Components Used

```js
ModalBuilder
TextInputBuilder
ActionRowBuilder
EmbedBuilder
ButtonBuilder
StringSelectMenuBuilder
```

---

# Node.js Packages

```bash
npm install discord.js sqlite3 dotenv googleapis
```

---

# Google Sheets Setup

## Requirement

- Google Cloud Console
- Google Sheets API
- Service Account

## Setup Flow

1. Create Google Cloud project
2. Enable Google Sheets API
3. Create Service Account
4. Download credentials JSON
5. Share spreadsheet to service account email

---

# Environment Variables

```env
DISCORD_TOKEN=
CLIENT_ID=
GUILD_ID=
GOOGLE_SHEET_ID=
GOOGLE_SERVICE_EMAIL=
GOOGLE_PRIVATE_KEY=
```

---

# Optional Features

## Future Features

### Leaderboard Positif

Menampilkan user yang paling banyak menerima pujian.

### Statistics Dashboard

- total feedback
- total kritik
- total pujian
- active users

### Web Admin Panel

- view logs
- blacklist users
- mute feedback feature
- export reports

### AI Toxic Detection

Menggunakan AI moderation untuk mendeteksi toxic message.

---

# Security Notes

Walaupun sistem bersifat anonim untuk user biasa, bot tetap wajib menyimpan identitas pengirim untuk:

- keamanan komunitas
- audit internal
- anti cyberbullying
- anti spam

---

# Recommended Deployment

## Free Hosting

- Railway
- Render
- Replit

## Production

- VPS Ubuntu
- PM2
- Docker

---

# Recommended Bot Names

- WhisperBox
- EchoAnon
- SaranBot
- Kritik.in
- SecretFeedback
- SilentTalk

---

# Final Goal

Membangun bot Discord anonim modern yang:

- aman
- profesional
- anti spam
- scalable
- user friendly
- memiliki audit log internal

