const db = require('../database/db');
const config = require('../config/config.json');

const COOLDOWN_MS = config.COOLDOWN_MINUTES * 60 * 1000;

/**
 * Mengecek apakah user masih dalam cooldown
 * @returns {{ onCooldown: boolean, remainingMs: number }}
 */
function checkCooldown(userId) {
  const row = db.getOrCreateQuota(userId);
  if (!row.last_message_at) return { onCooldown: false, remainingMs: 0 };

  const lastTime = new Date(row.last_message_at).getTime();
  const elapsed = Date.now() - lastTime;

  if (elapsed < COOLDOWN_MS) {
    return { onCooldown: true, remainingMs: COOLDOWN_MS - elapsed };
  }
  return { onCooldown: false, remainingMs: 0 };
}

/**
 * Mengecek apakah user masih punya quota
 * @returns {{ hasQuota: boolean, used: number, max: number }}
 */
function checkQuota(userId) {
  const row = db.getOrCreateQuota(userId);
  const used = row.used_count || 0;
  const max = config.MAX_DAILY_QUOTA;
  return { hasQuota: used < max, used, max };
}

/**
 * Menambah 1 quota penggunaan user
 */
function incrementQuota(userId) {
  db.incrementQuota(userId);
}

/**
 * Menyimpan log pesan ke database
 */
function saveMessageLog(payload) {
  db.saveMessageLog(payload);
}

/**
 * Mendapatkan log pesan berdasarkan ID
 */
function getMessageLog(messageId) {
  return db.getMessageLog(messageId);
}

/**
 * Mengecek apakah user di-blacklist
 */
function isBlacklisted(userId) {
  return db.isBlacklisted(userId);
}

/**
 * Mendapatkan statistik leaderboard
 */
function getLeaderboardStats() {
  return db.getLeaderboardStats();
}

module.exports = {
  checkCooldown,
  checkQuota,
  incrementQuota,
  saveMessageLog,
  getMessageLog,
  isBlacklisted,
  getLeaderboardStats,
};
