const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const File = require('../models/File');
const Folder = require('../models/Folder');
const User = require('../models/User');
const { upload, cloudinary } = require('../utils/cloudinary');

const sanitizeFile = (file) => {
    if (!file) return null;
    const fileObj = file.toObject ? file.toObject() : file;
    fileObj.hasPassword = !!fileObj.password;
    delete fileObj.password;
    return fileObj;
};

// Upload file
router.post('/upload', auth, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

        const fileSize = req.file.size || req.file.bytes || 0;
        const publicId = req.file.filename || req.file.public_id || `temp_${Date.now()}`;
        const fileUrl = req.file.path || req.file.secure_url;
        const fileType = req.file.mimetype || req.file.resource_type || 'application/octet-stream';

        // Check storage limit
        if (req.user.storageUsed + fileSize > req.user.storageLimit) {
            try { await cloudinary.uploader.destroy(publicId); } catch (err) { }
            return res.status(400).json({ message: 'Storage limit exceeded' });
        }

        const newFile = new File({
            name: req.body.name || req.file.originalname || 'Untitled',
            url: fileUrl,
            publicId: publicId,
            size: fileSize,
            type: fileType,
            owner: req.user._id,
            folder: (req.body.folder && req.body.folder !== 'null') ? req.body.folder : null
        });

        await newFile.save();
        await User.findByIdAndUpdate(req.user._id, { $inc: { storageUsed: fileSize } });

        res.status(201).json(sanitizeFile(newFile));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Rename file
router.patch('/:id/rename', auth, async (req, res) => {
    try {
        const file = await File.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { name: req.body.name },
            { new: true }
        );
        res.json(sanitizeFile(file));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Move file
router.patch('/:id/move', auth, async (req, res) => {
    try {
        const file = await File.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { folder: req.body.folder || null },
            { new: true }
        );
        res.json(sanitizeFile(file));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Trash file
router.patch('/:id/trash', auth, async (req, res) => {
    try {
        await File.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, { isTrashed: true, trashedAt: new Date() });
        res.json({ message: 'File moved to trash' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Star file
router.patch('/:id/star', auth, async (req, res) => {
    try {
        const file = await File.findById(req.params.id);
        file.isStarred = !file.isStarred;
        await file.save();
        res.json(sanitizeFile(file));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Star folder
router.patch('/folder/:id/star', auth, async (req, res) => {
    try {
        const folder = await Folder.findById(req.params.id);
        folder.isStarred = !folder.isStarred;
        await folder.save();
        res.json(folder);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Restore file
router.patch('/:id/restore', auth, async (req, res) => {
    try {
        await File.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, { isTrashed: false, trashedAt: null });
        res.json({ message: 'File restored' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Permanent delete
router.delete('/:id', auth, async (req, res) => {
    try {
        const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
        if (!file) return res.status(404).json({ message: 'File not found' });
        await cloudinary.uploader.destroy(file.publicId);
        await User.findByIdAndUpdate(req.user._id, { $inc: { storageUsed: -file.size } });
        await File.findByIdAndDelete(req.params.id);
        res.json({ message: 'File deleted permanently' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Share file
router.post('/:id/share', auth, async (req, res) => {
    try {
        const { email } = req.body;
        const file = await File.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { $addToSet: { sharedWith: email } },
            { new: true }
        );
        res.json(sanitizeFile(file));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Make a copy
router.post('/:id/copy', auth, async (req, res) => {
    try {
        const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
        if (!file) return res.status(404).json({ message: 'File not found' });

        const newFile = new File({
            name: `Copy of ${file.name}`,
            url: file.url,
            publicId: file.publicId,
            size: file.size,
            type: file.type,
            owner: req.user._id,
            folder: file.folder
        });

        await newFile.save();
        await User.findByIdAndUpdate(req.user._id, { $inc: { storageUsed: file.size } });
        res.status(201).json(sanitizeFile(newFile));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get starred files and folders
router.get('/starred', auth, async (req, res) => {
    try {
        const files = await File.find({ owner: req.user._id, isStarred: true, isTrashed: false });
        const folders = await Folder.find({ owner: req.user._id, isStarred: true, isTrashed: false });
        res.json({ files: files.map(sanitizeFile), folders });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get shared files
router.get('/shared', auth, async (req, res) => {
    try {
        const files = await File.find({ sharedWith: req.user.email, isTrashed: false }).populate('owner', 'name email');
        // Assuming folders do not have sharedWith currently
        res.json({ files: files.map(sanitizeFile), folders: [] });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get trashed files and folders
router.get('/trash', auth, async (req, res) => {
    try {
        const files = await File.find({ owner: req.user._id, isTrashed: true });
        const folders = await Folder.find({ owner: req.user._id, isTrashed: true });
        res.json({ files: files.map(sanitizeFile), folders });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get recent files and folders
router.get('/recent', auth, async (req, res) => {
    try {
        const files = await File.find({ owner: req.user._id, isTrashed: false }).sort({ updatedAt: -1 }).limit(10);
        const folders = await Folder.find({ owner: req.user._id, isTrashed: false }).sort({ updatedAt: -1 }).limit(10);
        res.json({ files: files.map(sanitizeFile), folders });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get storage stats by category
router.get('/storage-stats', auth, async (req, res) => {
    try {
        const stats = await File.aggregate([
            { $match: { owner: req.user._id, isTrashed: false } },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $regexMatch: { input: "$type", regex: /^image\// } }, "Images",
                            {
                                $cond: [
                                    { $regexMatch: { input: "$type", regex: /^video\// } }, "Videos",
                                    {
                                        $cond: [
                                            { $regexMatch: { input: "$type", regex: /(pdf|doc|docx|txt|spreadsheet|presentation)$/ } }, "Documents",
                                            "Others"
                                        ]
                                    }
                                ]
                            }
                        ]
                    },
                    totalSize: { $sum: "$size" },
                    count: { $sum: 1 }
                }
            }
        ]);
        const formattedStats = stats.reduce((acc, curr) => {
            acc[curr._id] = { size: curr.totalSize, count: curr.count };
            return acc;
        }, { Images: { size: 0, count: 0 }, Videos: { size: 0, count: 0 }, Documents: { size: 0, count: 0 }, Others: { size: 0, count: 0 } });
        res.json(formattedStats);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Search files and folders
router.get('/search', auth, async (req, res) => {
    try {
        const query = req.query.q;
        if (!query) return res.json({ files: [], folders: [] });
        const files = await File.find({ owner: req.user._id, name: { $regex: query, $options: 'i' }, isTrashed: false });
        const folders = await Folder.find({ owner: req.user._id, name: { $regex: query, $options: 'i' }, isTrashed: false });
        res.json({ files: files.map(sanitizeFile), folders });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update security settings
router.patch('/:id/secure-settings', auth, async (req, res) => {
    try {
        const { password, expiresAt, oneTimeDownload } = req.body;
        const updateData = {};
        if (password) updateData.password = await bcrypt.hash(password, 10);
        else if (password === null) updateData.password = null;
        if (expiresAt) updateData.expiresAt = new Date(expiresAt);
        else if (expiresAt === null) updateData.expiresAt = null;
        if (oneTimeDownload !== undefined) updateData.oneTimeDownload = oneTimeDownload;
        const file = await File.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, updateData, { new: true });
        res.json(sanitizeFile(file));
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Public info for shared links
router.get('/:id/public-info', async (req, res) => {
    try {
        const file = await File.findById(req.params.id);
        if (!file) return res.status(404).json({ message: 'File not found' });

        const isExpired = file.expiresAt && file.expiresAt < new Date();
        const isUsedUp = file.oneTimeDownload && file.downloaded;

        if (isExpired || isUsedUp) {
            return res.status(410).json({ message: 'This link has expired.' });
        }

        res.json({
            name: file.name,
            size: file.size,
            hasPassword: !!file.password,
            oneTimeDownload: file.oneTimeDownload
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Secure download route
router.get('/:id/download', async (req, res) => {
    try {
        const file = await File.findById(req.params.id);
        if (!file) return res.status(404).send('File not found');
        if (file.expiresAt && file.expiresAt < new Date()) return res.status(410).send('File has expired');
        if (file.oneTimeDownload && file.downloaded) return res.status(403).send('This file has already been downloaded once');
        if (file.password) {
            const password = req.query.password;
            if (!password) return res.status(401).send('Password required. Use ?password=... in URL');
            const isMatch = await bcrypt.compare(password, file.password);
            if (!isMatch) return res.status(401).send('Invalid password');
        }
        if (file.oneTimeDownload) {
            file.downloaded = true;
            await file.save();
        }
        res.redirect(file.url);
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// Add voice note
router.post('/:id/voice-note', auth, upload.single('voiceNote'), async (req, res) => {
    try {
        const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
        if (!file) {
            if (req.file && (req.file.filename || req.file.public_id)) {
                await cloudinary.uploader.destroy(req.file.filename || req.file.public_id, { resource_type: 'video' });
            }
            return res.status(404).json({ message: 'File not found' });
        }

        if (!req.file) return res.status(400).json({ message: 'No voice note provided' });

        file.voiceNoteUrl = req.file.path || req.file.secure_url;
        await file.save();
        res.json(sanitizeFile(file));
    } catch (err) {
        console.error('Voice Note Error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
