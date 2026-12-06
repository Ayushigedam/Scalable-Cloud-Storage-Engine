require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const folderRoutes = require('./routes/folders');
const fileRoutes = require('./routes/files');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/files', fileRoutes);

// Error handler
app.use((err, req, res, next) => {
    console.error('Global Error Handler:', err);
    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

// Database Connection
mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
})
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch((err) => {
        console.error('❌ MongoDB connection error details:');
        console.error('Message:', err.message);
        console.error('Code:', err.code);
        if (err.message.includes('ENOTFOUND')) {
            console.error('💡 Tip: This looks like a DNS/network issue. Check your internet connection.');
        }
    });

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => { // Listen on all interfaces for local network cloud
    console.log(`Server running on port ${PORT}`);
    console.log(`Local Access: http://localhost:${PORT}`);
    // Instruction for local network access
    const { networkInterfaces } = require('os');
    const nets = networkInterfaces();
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                console.log(`Network Access: http://${net.address}:${PORT}`);
            }
        }
    }
});

// Automated Cleanup for Expired and Trashed Files
const File = require('./models/File');
const Folder = require('./models/Folder');
const { cloudinary } = require('./utils/cloudinary');
const User = require('./models/User');

setInterval(async () => {
    try {
        const now = new Date();
        const oneDayAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));

        // Expired Files
        const expiredFiles = await File.find({ expiresAt: { $lt: now } });
        for (const file of expiredFiles) {
            console.log(`🗑️ Deleting expired file: ${file.name}`);
            try {
                await cloudinary.uploader.destroy(file.publicId);
                await User.findByIdAndUpdate(file.owner, { $inc: { storageUsed: -file.size } });
                await File.findByIdAndDelete(file._id);
            } catch (err) {
                console.error('Failed to cleanup expired file:', err);
            }
        }

        // 24 Hour Trashed Files
        const oldTrashedFiles = await File.find({ isTrashed: true, trashedAt: { $lt: oneDayAgo } });
        for (const file of oldTrashedFiles) {
            console.log(`🗑️ Deleting >24h trashed file: ${file.name}`);
            try {
                await cloudinary.uploader.destroy(file.publicId);
                await User.findByIdAndUpdate(file.owner, { $inc: { storageUsed: -file.size } });
                await File.findByIdAndDelete(file._id);
            } catch (err) {
                console.error('Failed to cleanup old trashed file:', err);
            }
        }

        // 24 Hour Trashed Folders
        const oldTrashedFolders = await Folder.find({ isTrashed: true, trashedAt: { $lt: oneDayAgo } });
        for (const folder of oldTrashedFolders) {
            console.log(`🗑️ Deleting >24h trashed folder: ${folder.name}`);
            try {
                await Folder.findByIdAndDelete(folder._id);
            } catch (err) {
                console.error('Failed to cleanup old trashed folder:', err);
            }
        }

    } catch (err) {
        console.error('Automated cleanup error:', err);
    }
}, 60000); // Check every minute
