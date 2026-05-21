/**
 * SimpleDB — Database ringan berbasis file JSON
 * Tidak perlu kompilasi native, langsung jalan di semua platform.
 * Menyimpan data ke: database/data.json
 */

const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data.json');

// Struktur data default
const DEFAULT_DATA = {
  user_quota: [],   // { user_id, date, used_count, last_message_at }
  blacklist: [],    // { user_id, reason, banned_at }
  message_logs: [], // { message_id, sender_id, sender_username, target_id, target_username, category, message, status, sent_at }
};

// ─── Internal helpers ──────────────────────────────────────────────────────

function readData() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      writeData(DEFAULT_DATA);
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    writeData(DEFAULT_DATA);
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

function writeData(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function now() {
  return new Date().toISOString();
}

// ─── USER QUOTA ───────────────────────────────────────────────────────────

/**
 * Ambil data quota user hari ini.
 * Otomatis buat entry baru jika belum ada.
 */
function getOrCreateQuota(userId) {
  const today = new Date().toISOString().split('T')[0];
  const data = readData();

  let row = data.user_quota.find(r => r.user_id === userId && r.date === today);
  if (!row) {
    row = { user_id: userId, date: today, used_count: 0, last_message_at: null };
    data.user_quota.push(row);
    writeData(data);
  }
  return row;
}

/**
 * Tambah 1 quota dan update last_message_at
 */
function incrementQuota(userId) {
  const today = new Date().toISOString().split('T')[0];
  const data = readData();

  const idx = data.user_quota.findIndex(r => r.user_id === userId && r.date === today);
  if (idx === -1) {
    data.user_quota.push({ user_id: userId, date: today, used_count: 1, last_message_at: now() });
  } else {
    data.user_quota[idx].used_count += 1;
    data.user_quota[idx].last_message_at = now();
  }
  writeData(data);
}

// ─── BLACKLIST ────────────────────────────────────────────────────────────

function isBlacklisted(userId) {
  const data = readData();
  return data.blacklist.some(r => r.user_id === userId);
}

function addBlacklist(userId, reason = '') {
  const data = readData();
  if (!data.blacklist.find(r => r.user_id === userId)) {
    data.blacklist.push({ user_id: userId, reason, banned_at: now() });
    writeData(data);
  }
}

// ─── MESSAGE LOGS ─────────────────────────────────────────────────────────

function saveMessageLog({ messageId, senderId, senderUsername, targetId, targetUsername, category, message, status = 'delivered' }) {
  const data = readData();
  data.message_logs.push({
    message_id: messageId,
    sender_id: senderId,
    sender_username: senderUsername,
    target_id: targetId,
    target_username: targetUsername,
    category,
    message,
    status,
    sent_at: now(),
  });
  writeData(data);
}

function getMessageLog(messageId) {
  const data = readData();
  return data.message_logs.find(r => r.message_id === messageId) || null;
}

// ─── LEADERBOARD ──────────────────────────────────────────────────────────

function getLeaderboardStats() {
  const data = readData();
  const stats = {};

  // Kelompokkan data berdasarkan target_id
  for (const log of data.message_logs) {
    if (!stats[log.target_id]) {
      stats[log.target_id] = {
        target_id: log.target_id,
        target_username: log.target_username,
        total: 0,
        pujian: 0,
        apresiasi: 0,
        saran: 0,
        kritik: 0
      };
    }

    const cat = (log.category || '').toLowerCase();
    stats[log.target_id].total += 1;

    if (cat === 'pujian') stats[log.target_id].pujian += 1;
    else if (cat === 'apresiasi') stats[log.target_id].apresiasi += 1;
    else if (cat === 'saran') stats[log.target_id].saran += 1;
    else if (cat === 'kritik') stats[log.target_id].kritik += 1;
  }

  // Ubah object jadi array dan urutkan berdasarkan total terbanyak
  const sorted = Object.values(stats).sort((a, b) => b.total - a.total);
  return sorted;
}

// ─── Init ─────────────────────────────────────────────────────────────────

// Pastikan folder database & file data.json ada saat startup
if (!fs.existsSync(__dirname)) fs.mkdirSync(__dirname, { recursive: true });
readData(); // trigger buat file jika belum ada
console.log('[DB] Database siap:', DB_FILE);

module.exports = {
  getOrCreateQuota,
  incrementQuota,
  isBlacklisted,
  addBlacklist,
  saveMessageLog,
  getMessageLog,
  getLeaderboardStats,
};
