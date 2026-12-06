import { useRef, useEffect } from 'react';
import {
    Share2, Star, Trash2, Edit2, Download, ExternalLink,
    Copy, Sparkles, ChevronRight, FolderOpen, Info,
    ThumbsDown, Pencil, FileText, Shield, Mic
} from 'lucide-react';
import { useDrive } from '../context/DriveContext';

const ContextMenuItem = ({ icon: Icon, label, onClick, danger, shortcut, hasSubmenu, disabled }) => (
    <button
        onClick={disabled ? undefined : onClick}
        disabled={disabled}
        className={`flex items-center gap-3 w-full px-4 py-2 text-sm transition-colors relative group
            ${disabled ? 'opacity-40 cursor-default' : 'hover:bg-black/5 cursor-pointer'} 
            ${danger ? 'text-red-600' : 'text-drive-text'}`}
    >
        <Icon className={`w-[18px] h-[18px] ${danger ? 'text-red-600' : 'text-gray-600'}`} />
        <span className="flex-1 text-left">{label}</span>
        {shortcut && <span className="text-[10px] text-gray-400 font-sans">{shortcut}</span>}
        {hasSubmenu && <ChevronRight className="w-4 h-4 text-gray-400" />}
    </button>
);

const ContextMenu = ({ onClose, item, type, onSecureSettings, onShowInfo, onAddVoiceNote, onShare }) => {
    const menuRef = useRef();
    const {
        renameFile, renameFolder, starFile, starFolder, trashFile, trashFolder,
        shareFile, restoreFile, restoreFolder, deleteFile, deleteFolder, view, copyFile
    } = useDrive();

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                onClose();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    const handleRename = () => {
        onClose();
        setTimeout(() => {
            const newName = window.prompt('Enter new name:', item.name);
            if (!newName) return;
            if (type === 'file') renameFile(item._id, newName);
            else renameFolder(item._id, newName);
        }, 10);
    };

    const handleStar = () => {
        onClose();
        if (type === 'file') starFile(item._id);
        else starFolder(item._id);
    };

    const handleTrash = () => {
        onClose();
        setTimeout(() => {
            if (window.confirm('Are you sure you want to move this to trash?')) {
                if (type === 'file') trashFile(item._id);
                else trashFolder(item._id);
            }
        }, 10);
    };

    const handleRestore = () => {
        onClose();
        if (type === 'file') restoreFile(item._id);
        else restoreFolder(item._id);
    };

    const handleDeleteForever = () => {
        onClose();
        setTimeout(() => {
            if (window.confirm('This will be deleted PERMANENTLY. Continue?')) {
                if (type === 'file') deleteFile(item._id);
                else deleteFolder(item._id);
            }
        }, 10);
    };

    const handleShare = () => {
        if (type === 'file') onShare(item);
        onClose();
    };

    const handleDownload = () => {
        if (type === 'file') {
            let password = '';
            if (item.hasPassword) {
                password = window.prompt('This file is password protected. Enter password:');
                if (password === null) return; // Cancelled
            }
            const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
            const downloadUrl = `${baseUrl}/files/${item._id}/download${password ? `?password=${encodeURIComponent(password)}` : ''}`;
            window.open(downloadUrl, '_blank');
        }
        onClose();
    };

    const handleCopy = () => {
        if (type === 'file') copyFile(item._id);
        onClose();
    };

    const handleSecureSettings = () => {
        onSecureSettings(item);
        onClose();
    };

    const handleShowInfo = () => {
        if (type === 'file') onShowInfo(item);
        onClose();
    };

    const handleAddVoiceNote = () => {
        if (type === 'file') onAddVoiceNote(item);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/10 backdrop-blur-[1px]"
                onClick={onClose}
            />

            <div
                ref={menuRef}
                className="relative bg-white shadow-2xl border border-gray-200 rounded-xl py-2 w-[320px] animate-in fade-in zoom-in-95 duration-100 select-none shadow-black/10"
            >
                {view === 'trash' ? (
                    <>
                        <ContextMenuItem icon={ExternalLink} label="Restore" onClick={handleRestore} />
                        <ContextMenuItem icon={Trash2} label="Delete permanently" onClick={handleDeleteForever} danger />
                    </>
                ) : (
                    <>
                        <ContextMenuItem icon={ExternalLink} label="Open with" hasSubmenu />

                        <hr className="my-1.5 border-gray-100" />

                        <ContextMenuItem icon={Download} label="Download" onClick={handleDownload} />
                        <ContextMenuItem icon={Pencil} label="Rename" onClick={handleRename} shortcut="Ctrl+Alt+E" />
                        <ContextMenuItem icon={Copy} label="Make a copy" onClick={handleCopy} shortcut="Ctrl+C Ctrl+V" />
                        <ContextMenuItem
                            icon={Star}
                            label={item.isStarred ? "Remove from starred" : "Add to starred"}
                            onClick={handleStar}
                        />

                        <hr className="my-1.5 border-gray-100" />

                        {type === 'file' && (
                            <>
                                <ContextMenuItem
                                    icon={Shield}
                                    label="Secure settings"
                                    onClick={handleSecureSettings}
                                />
                                <ContextMenuItem
                                    icon={Mic}
                                    label="Add voice note"
                                    onClick={handleAddVoiceNote}
                                />
                            </>
                        )}

                        <ContextMenuItem icon={Sparkles} label="Summarize this file" disabled />

                        <hr className="my-1.5 border-gray-100" />

                        <ContextMenuItem icon={Share2} label="Share" onClick={handleShare} hasSubmenu />
                        <ContextMenuItem icon={FolderOpen} label="Organize" hasSubmenu />
                        <ContextMenuItem icon={Info} label="File information" onClick={handleShowInfo} hasSubmenu />

                        <hr className="my-1.5 border-gray-100" />

                        <ContextMenuItem icon={Trash2} label="Move to trash" onClick={handleTrash} shortcut="Delete" />
                        <ContextMenuItem icon={ThumbsDown} label="Not a helpful suggestion" />
                    </>
                )}
            </div>
        </div>
    );
};

export default ContextMenu;
