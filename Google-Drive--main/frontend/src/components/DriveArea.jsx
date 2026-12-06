import { useState } from 'react';
import { Folder, FileText, MoreVertical, Star, ChevronRight, Cloud } from 'lucide-react';
import { useDrive } from '../context/DriveContext';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import ContextMenu from './ContextMenu';
import FilePreviewModal from './FilePreviewModal';
import SecureSettingsModal from './SecureSettingsModal';
import FileInfoModal from './FileInfoModal';
import VoiceNoteModal from './VoiceNoteModal';
import ShareModal from './ShareModal';

const FolderCard = ({ folder, onDoubleClick, onContextMenu, onMove }) => {
    const handleDragStart = (e) => {
        e.dataTransfer.setData('itemId', folder._id);
        e.dataTransfer.setData('type', 'folder');
    };

    const handleDragOver = (e) => e.preventDefault();

    const handleDrop = (e) => {
        e.preventDefault();
        const itemId = e.dataTransfer.getData('itemId');
        const type = e.dataTransfer.getData('type');
        if (itemId !== folder._id) {
            onMove(itemId, folder._id, type);
        }
    };

    return (
        <motion.div
            draggable
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            whileHover={{ backgroundColor: 'var(--color-drive-hover)' }}
            onDoubleClick={() => onDoubleClick(folder._id)}
            onContextMenu={(e) => onContextMenu(e, folder, 'folder')}
            className="flex items-center gap-3 p-3 border border-drive-border rounded-lg cursor-pointer group transition-colors select-none"
        >
            <Folder className="w-6 h-6 text-drive-text fill-drive-text" />
            <span className="flex-1 truncate text-sm font-medium">{folder.name}</span>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    onContextMenu({ ...e, clientX: rect.left, clientY: rect.bottom, preventDefault: () => { } }, folder, 'folder');
                }}
                className="p-1 hover:bg-black/10 rounded-full transition-colors"
            >
                <MoreVertical className="w-4 h-4 text-drive-text opacity-0 group-hover:opacity-100" />
            </button>
        </motion.div>
    );
};

const FileCard = ({ file, onContextMenu, onDoubleClick }) => {
    const handleDragStart = (e) => {
        e.dataTransfer.setData('itemId', file._id);
        e.dataTransfer.setData('type', 'file');
    };

    return (
        <motion.div
            draggable
            onDragStart={handleDragStart}
            whileHover={{ scale: 1.02 }}
            onDoubleClick={() => onDoubleClick(file)}
            onContextMenu={(e) => onContextMenu(e, file, 'file')}
            className="flex flex-col border border-drive-border rounded-lg group transition-colors overflow-hidden h-64 select-none"
        >
            <div className="h-44 bg-gray-50 flex items-center justify-center border-b border-drive-border relative overflow-hidden">
                {file.type?.startsWith('image') ? (
                    <img src={file.url} alt={file.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                ) : (
                    <FileText className="w-16 h-16 text-drive-text stroke-1" />
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
            </div>
            <div className="p-4 flex flex-col justify-center gap-1">
                <div className="flex items-center gap-3 w-full">
                    <FileText className="w-5 h-5 text-drive-blue shrink-0" />
                    <span className="flex-1 text-sm font-medium truncate">{file.name}</span>
                    {file.isStarred && <Star className="w-4 h-4 text-drive-yellow fill-drive-yellow" />}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            onContextMenu({ ...e, clientX: rect.left, clientY: rect.bottom, preventDefault: () => { } }, file, 'file');
                        }}
                        className="p-1.5 hover:bg-black/10 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                    >
                        <MoreVertical className="w-5 h-5 text-drive-text" />
                    </button>
                </div>
                {file.owner?.name && (
                    <div className="flex items-center gap-1.5 pl-8 opacity-70">
                        <span className="text-xs font-medium text-drive-text truncate">Shared by • {file.owner.name}</span>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

const DriveArea = () => {
    const { folders, files, viewMode, fetchContent, setCurrentFolder, currentFolder, view, setView, moveItem, trashFile, trashFolder } = useDrive();
    const [contextMenu, setContextMenu] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [secureModalItem, setSecureModalItem] = useState(null);
    const [infoModalItem, setInfoModalItem] = useState(null);
    const [voiceNoteModalItem, setVoiceNoteModalItem] = useState(null);
    const [shareModalItem, setShareModalItem] = useState(null);

    const handleFolderClick = (id) => {
        setCurrentFolder(id);
        fetchContent(id);
    };

    const handleContextMenu = (e, item, type) => {
        e.preventDefault();
        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            item,
            type
        });
    };

    return (
        <main className="flex-1 p-6 overflow-y-auto bg-white custom-scrollbar" onContextMenu={(e) => e.preventDefault()}>
            <div className="flex items-center gap-2 text-lg text-gray-700 mb-8 pb-2 border-b border-drive-border">
                <button
                    onClick={() => { handleFolderClick(null); setView('mydrive'); }}
                    className="hover:bg-gray-100 px-3 py-1 rounded-md transition-colors capitalize font-medium"
                >
                    {view === 'mydrive' ? 'My Drive' : view.replace('-', ' ')}
                </button>
                {currentFolder && (
                    <>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                        <span className="px-2 font-medium bg-drive-sidebar rounded-md text-sm py-1">Folder Content</span>
                    </>
                )}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={currentFolder + view}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    {folders.length > 0 && (
                        <section className="mb-10">
                            <h2 className="text-sm font-semibold text-drive-text mb-4 uppercase tracking-wider">Folders</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                                {folders.map(f => (
                                    <FolderCard key={f._id} folder={f} onDoubleClick={handleFolderClick} onContextMenu={handleContextMenu} onMove={moveItem} />
                                ))}
                            </div>
                        </section>
                    )}

                    {files.length > 0 && (
                        <section>
                            <h2 className="text-sm font-semibold text-drive-text mb-4 uppercase tracking-wider">Files</h2>
                            {viewMode === 'grid' ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                                    {files.map(f => (
                                        <FileCard key={f._id} file={f} onContextMenu={handleContextMenu} onDoubleClick={setSelectedFile} />
                                    ))}
                                </div>
                            ) : (
                                <div className="border border-drive-border rounded-xl overflow-hidden shadow-sm bg-white">
                                    <table className="w-full text-left text-sm">
                                        <thead className="border-b border-drive-border bg-drive-sidebar">
                                            <tr>
                                                <th className="p-4 font-semibold text-gray-600">Name</th>
                                                <th className="p-4 font-semibold text-gray-600">Owner</th>
                                                <th className="p-4 font-semibold text-gray-600">Last modified</th>
                                                <th className="p-4 font-semibold text-gray-600">File size</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {files.map(f => (
                                                <motion.tr
                                                    key={f._id}
                                                    draggable
                                                    onDragStart={(e) => {
                                                        e.dataTransfer.setData('itemId', f._id);
                                                        e.dataTransfer.setData('type', 'file');
                                                    }}
                                                    onContextMenu={(e) => handleContextMenu(e, f, 'file')}
                                                    onDoubleClick={() => setSelectedFile(f)}
                                                    className="hover:bg-drive-hover border-b border-drive-border last:border-0 group cursor-pointer transition-colors"
                                                >
                                                    <td className="p-4 flex items-center gap-3">
                                                        <FileText className="w-5 h-5 text-drive-blue" />
                                                        <span className="truncate font-medium">{f.name}</span>
                                                    </td>
                                                    <td className="p-4 text-drive-text">{f.owner?.name || 'me'}</td>
                                                    <td className="p-4 text-drive-text">{format(new Date(f.updatedAt), 'MMM d, yyyy')}</td>
                                                    <td className="p-4 text-drive-text text-right font-mono">{(f.size / 1024).toFixed(1)} KB</td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    )}

                    {folders.length === 0 && files.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-[50vh] text-drive-text opacity-60">
                            <div className="w-48 h-48 mb-6 bg-gray-50 rounded-full flex items-center justify-center border-4 border-dashed border-gray-200">
                                <Cloud className="w-24 h-24 text-gray-300" />
                            </div>
                            <h3 className="text-xl font-medium">No items found</h3>
                            <p className="text-sm">Drag files here or use the "New" button</p>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {contextMenu && (
                <ContextMenu
                    {...contextMenu}
                    onClose={() => setContextMenu(null)}
                    onSecureSettings={(item) => setSecureModalItem(item)}
                    onShowInfo={(item) => setInfoModalItem(item)}
                    onAddVoiceNote={(item) => setVoiceNoteModalItem(item)}
                    onShare={(item) => setShareModalItem(item)}
                />
            )}

            <SecureSettingsModal
                isOpen={!!secureModalItem}
                onClose={() => setSecureModalItem(null)}
                item={secureModalItem}
            />

            <FileInfoModal
                isOpen={!!infoModalItem}
                onClose={() => setInfoModalItem(null)}
                item={infoModalItem}
            />

            <VoiceNoteModal
                isOpen={!!voiceNoteModalItem}
                onClose={() => setVoiceNoteModalItem(null)}
                file={voiceNoteModalItem}
            />

            <FilePreviewModal
                isOpen={!!selectedFile}
                onClose={() => setSelectedFile(null)}
                file={selectedFile}
            />

            <ShareModal
                isOpen={!!shareModalItem}
                onClose={() => setShareModalItem(null)}
                item={shareModalItem}
            />
        </main>
    );
};

export default DriveArea;
