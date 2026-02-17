const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { encrypt, decrypt } = require('../utils/crypto');

const upsertEncryptedProfile = async (userId, data, sourceDocumentPath = null) => {
  const encrypted = {
    full_name: encrypt(data.full_name),
    dob: encrypt(data.dob),
    address: encrypt(data.address),
    id_number: encrypt(data.id_number),
    phone: encrypt(data.phone)
  };

  const existing = await db.query('SELECT id FROM user_profile_data WHERE user_id = $1', [userId]);

  if (!existing.rows.length) {
    await db.query(
      `INSERT INTO user_profile_data
      (id, user_id, full_name, dob, address, id_number, phone, source_document_path)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [uuidv4(), userId, encrypted.full_name, encrypted.dob, encrypted.address, encrypted.id_number, encrypted.phone, sourceDocumentPath]
    );
  } else {
    await db.query(
      `UPDATE user_profile_data
       SET full_name = $1, dob = $2, address = $3, id_number = $4, phone = $5,
           source_document_path = $6, updated_at = NOW()
       WHERE user_id = $7`,
      [encrypted.full_name, encrypted.dob, encrypted.address, encrypted.id_number, encrypted.phone, sourceDocumentPath, userId]
    );
  }
};

const getDecryptedProfile = async (userId) => {
  const result = await db.query(
    `SELECT full_name, dob, address, id_number, phone
     FROM user_profile_data
     WHERE user_id = $1`,
    [userId]
  );

  if (!result.rows.length) {
    return null;
  }

  const row = result.rows[0];
  return {
    full_name: decrypt(row.full_name),
    dob: decrypt(row.dob),
    address: decrypt(row.address),
    id_number: decrypt(row.id_number),
    phone: decrypt(row.phone)
  };
};

module.exports = {
  upsertEncryptedProfile,
  getDecryptedProfile
};
