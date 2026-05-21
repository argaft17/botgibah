/**
 * Menyimpan draft feedback user sebelum disubmit.
 * Key: User ID
 * Value: { targetId: String|null, category: String|null }
 */
const drafts = new Map();

module.exports = {
  drafts
};
