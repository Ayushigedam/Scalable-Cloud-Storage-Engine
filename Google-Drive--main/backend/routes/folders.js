const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Folder = require('../models/Folder');
const File = require('../models/File');

const sanitizeFile = (file) => {
    if (!file) return null;
    const fileObj = file.toObject ? file.toObject() : file;
    fileObj.hasPassword = !!fileObj.password;
    delete fileObj.password;
    return fileObj;
};

// Get root folder content
router.get('/', auth, async (req, res) => {
    try {
        const folders = await Folder.find({ owner: req.user._id, parentFolder: null, isTrashed: false });
        const files = await File.find({ owner: req.user._id, folder: null, isTrashed: false });
        res.json({ folders, files: files.map(sanitizeFile) });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get specific folder content
router.get('/:folderId', auth, async (req, res) => {
    try {
        const folderId = req.params.folderId;
        const folders = await Folder.find({ owner: req.user._id, parentFolder: folderId, isTrashed: false });
        const files = await File.find({ owner: req.user._id, folder: folderId, isTrashed: false });
        res.json({ folders, files: files.map(sanitizeFile) });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create folder
router.post('/', auth, async (req, res) => {
    try {
        const { name, parentFolder } = req.body;
        const newFolder = new Folder({
            name,
            owner: req.user._id,
            parentFolder: parentFolder || null
        });
        await newFolder.save();
        res.status(201).json(newFolder);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Rename folder
router.patch('/:id/rename', auth, async (req, res) => {
    try {
        const folder = await Folder.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { name: req.body.name },
            { new: true }
        );
        res.json(folder);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Move folder
router.patch('/:id/move', auth, async (req, res) => {
    try {
        // Basic check to prevent moving into itself
        if (req.params.id === req.body.parentFolder) {
            return res.status(400).json({ message: 'Cannot move folder into itself' });
        }
        const folder = await Folder.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { parentFolder: req.body.parentFolder || null },
            { new: true }
        );
        res.json(folder);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Move to trash
router.patch('/:id/trash', auth, async (req, res) => {
    try {
        await Folder.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, { isTrashed: true, trashedAt: new Date() });
        res.json({ message: 'Folder moved to trash' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Restore from trash
router.patch('/:id/restore', auth, async (req, res) => {
    try {
        await Folder.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, { isTrashed: false, trashedAt: null });
        res.json({ message: 'Folder restored' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Permanent delete
router.delete('/:id', auth, async (req, res) => {
    try {
        // Also delete all files in this folder? For now just the folder
        await Folder.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
        res.json({ message: 'Folder deleted permanently' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
