const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    name: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    size: { type: Number, required: true },
    type: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    folder: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
    isTrashed: { type: Boolean, default: false },
    trashedAt: { type: Date, default: null },
    isStarred: { type: Boolean, default: false },
    sharedWith: [{ type: String }], // emails
    password: { type: String, default: null },
    expiresAt: { type: Date, default: null },
    oneTimeDownload: { type: Boolean, default: false },
    downloaded: { type: Boolean, default: false },
    voiceNoteUrl: { type: String, default: null },
}, { timestamps: true });

module.exports = mongoose.model('File', fileSchema);
