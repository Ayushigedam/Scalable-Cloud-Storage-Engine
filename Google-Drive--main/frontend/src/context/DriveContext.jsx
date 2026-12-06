import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const DriveContext = createContext();

export const DriveProvider = ({ children }) => {
    const [currentFolder, setCurrentFolder] = useState(null);
    const [folders, setFolders] = useState([]);
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [storageStats, setStorageStats] = useState(null);
    const [viewMode, setViewMode] = useState(() => {
        return localStorage.getItem('driveViewMode') || 'grid';
    }); // 'grid' or 'list'

    useEffect(() => {
        localStorage.setItem('driveViewMode', viewMode);
    }, [viewMode]);

    const [view, setView] = useState('mydrive'); // 'mydrive', 'starred', 'trash', 'shared'

    const fetchContent = useCallback(async (folderId = null) => {
        setLoading(true);
        try {
            let url = (folderId && view === 'mydrive') ? `/folders/${folderId}` : '/folders';
            if (view === 'starred') url = '/files/starred';
            else if (view === 'trash') url = '/files/trash';
            else if (view === 'recent') url = '/files/recent';
            else if (view === 'shared') url = '/files/shared';

            const { data } = await api.get(url);
            if (data.folders && data.files) {
                setFolders(data.folders);
                setFiles(data.files);
            } else if (Array.isArray(data)) {
                setFolders([]);
                setFiles(data);
            } else {
                setFolders(data.folders || []);
                setFiles(data.files || []);
            }
        } catch (err) {
            toast.error('Failed to load content');
        } finally {
            setLoading(false);
        }
    }, [view]);

    const starFolder = async (id) => {
        try {
            const { data } = await api.patch(`/files/folder/${id}/star`);
            setFolders(prev => prev.map(f => f._id === id ? data : f));
            toast.success(data.isStarred ? 'Starred' : 'Removed star');
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const createFolder = async (name, parentId = null) => {
        try {
            const { data } = await api.post('/folders', { name, parentFolder: parentId });
            setFolders(prev => [...prev, data]);
            toast.success('Folder created');
        } catch (err) {
            toast.error('Failed to create folder');
        }
    };

    const uploadFile = async (file, folderId = null) => {
        const formData = new FormData();
        if (folderId) formData.append('folder', folderId);
        formData.append('file', file);

        const toastId = toast.loading(`Uploading ${file.name}...`);
        try {
            const { data } = await api.post('/files/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFiles(prev => [...prev, data]);
            toast.success('Upload complete', { id: toastId });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed', { id: toastId });
        }
    };

    const createBlankFile = async (name, type, folderId = null) => {
        let content = '';
        let mimeType = 'text/plain';
        let extension = '.txt';

        if (type === 'doc') {
            mimeType = 'application/vnd.google-apps.document';
            extension = '.docx';
        } else if (type === 'sheet') {
            mimeType = 'application/vnd.google-apps.spreadsheet';
            extension = '.xlsx';
        } else if (type === 'slide') {
            mimeType = 'application/vnd.google-apps.presentation';
            extension = '.pptx';
        }

        const blob = new Blob([content], { type: mimeType });
        const file = new File([blob], `${name}${extension}`, { type: mimeType });
        await uploadFile(file, folderId);
    };

    const searchContent = async (query) => {
        if (!query) return fetchContent(currentFolder);
        setLoading(true);
        try {
            const { data } = await api.get(`/files/search?q=${query}`);
            setFiles(data.files);
            setFolders(data.folders);
        } catch (err) {
            toast.error('Search failed');
        } finally {
            setLoading(false);
        }
    };

    const renameFolder = async (id, name) => {
        try {
            const { data } = await api.patch(`/folders/${id}/rename`, { name });
            setFolders(prev => prev.map(f => f._id === id ? data : f));
            toast.success('Folder renamed');
        } catch (err) {
            toast.error('Rename failed');
        }
    };

    const trashFolder = async (id) => {
        try {
            await api.patch(`/folders/${id}/trash`);
            setFolders(prev => prev.filter(f => f._id !== id));
            toast.success('Moved to trash');
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const renameFile = async (id, name) => {
        try {
            const { data } = await api.patch(`/files/${id}/rename`, { name });
            setFiles(prev => prev.map(f => f._id === id ? data : f));
            toast.success('File renamed');
        } catch (err) {
            toast.error('Rename failed');
        }
    };

    const starFile = async (id) => {
        try {
            const { data } = await api.patch(`/files/${id}/star`);
            setFiles(prev => prev.map(f => f._id === id ? data : f));
            toast.success(data.isStarred ? 'Starred' : 'Removed star');
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const trashFile = async (id) => {
        try {
            await api.patch(`/files/${id}/trash`);
            setFiles(prev => prev.filter(f => f._id !== id));
            toast.success('Moved to trash');
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const shareFile = async (id, email) => {
        try {
            await api.post(`/files/${id}/share`, { email });
            toast.success('Shared successfully');
        } catch (err) {
            toast.error('Sharing failed');
        }
    };

    const restoreFolder = async (id) => {
        try {
            await api.patch(`/folders/${id}/restore`);
            setFolders(prev => prev.filter(f => f._id !== id));
            toast.success('Folder restored');
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const deleteFolder = async (id) => {
        try {
            await api.delete(`/folders/${id}`);
            setFolders(prev => prev.filter(f => f._id !== id));
            toast.success('Deleted permanently');
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const restoreFile = async (id) => {
        try {
            await api.patch(`/files/${id}/restore`);
            setFiles(prev => prev.filter(f => f._id !== id));
            toast.success('File restored');
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const deleteFile = async (id) => {
        try {
            await api.delete(`/files/${id}`);
            setFiles(prev => prev.filter(f => f._id !== id));
            toast.success('Deleted permanently');
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const copyFile = async (id) => {
        try {
            const { data } = await api.post(`/files/${id}/copy`);
            setFiles(prev => [...prev, data]);
            toast.success('Copy created');
        } catch (err) {
            toast.error('Failed to copy file');
        }
    };

    const uploadVoiceNote = async (id, audioBlob) => {
        const formData = new FormData();
        formData.append('voiceNote', audioBlob, 'voicenote.webm');

        const toastId = toast.loading('Uploading voice note...');
        try {
            const { data } = await api.post(`/files/${id}/voice-note`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFiles(prev => prev.map(f => f._id === id ? data : f));
            toast.success('Voice note added', { id: toastId });
        } catch (err) {
            toast.error('Failed to upload voice note', { id: toastId });
        }
    };

    const moveItem = async (itemId, targetFolderId, type) => {
        try {
            if (type === 'file') {
                await api.patch(`/files/${itemId}/move`, { folder: targetFolderId });
                setFiles(prev => prev.filter(f => f._id !== itemId));
            } else {
                await api.patch(`/folders/${itemId}/move`, { parentFolder: targetFolderId });
                setFolders(prev => prev.filter(f => f._id !== itemId));
            }
            toast.success('Item moved');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Move failed');
        }
    };

    const getStorageStats = async () => {
        try {
            const { data } = await api.get('/files/storage-stats');
            setStorageStats(data);
        } catch (err) {
            console.error('Failed to fetch storage stats');
        }
    };

    return (
        <DriveContext.Provider value={{
            currentFolder, setCurrentFolder,
            folders, files,
            loading, fetchContent,
            createFolder, uploadFile, createBlankFile,
            viewMode, setViewMode,
            searchContent,
            storageStats, getStorageStats,
            renameFolder, trashFolder, restoreFolder, deleteFolder, starFolder,
            renameFile, starFile, trashFile, shareFile, restoreFile, deleteFile, copyFile,
            uploadVoiceNote,
            moveItem,
            view, setView
        }}>
            {children}
        </DriveContext.Provider>
    );
};

export const useDrive = () => useContext(DriveContext);
