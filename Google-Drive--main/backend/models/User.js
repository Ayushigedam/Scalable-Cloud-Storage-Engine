const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  storageUsed: { type: Number, default: 0 }, // in bytes
  storageLimit: { type: Number, default: 15 * 1024 * 1024 * 1024 }, // 15GB in bytes
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
