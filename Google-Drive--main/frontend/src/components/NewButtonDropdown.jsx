import { useRef, useEffect } from 'react';
import { FolderPlus, FileUp, FolderUp, X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NewButtonDropdown = ({ isOpen, onClose, onNewFolder, onFileUpload, onNewFile }) => {
    const dropdownRef = useRef();

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/5 backdrop-blur-[1px]"
                    />

                    <motion.div
                        ref={dropdownRef}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative bg-white shadow-2xl border border-drive-border rounded-xl py-2 w-72 overflow-hidden shadow-black/10"
                    >
                        <div className="px-4 py-2 border-b border-gray-100 mb-1">
                            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">New</h3>
                        </div>
                        <button
                            onClick={() => { onNewFolder(); onClose(); }}
                            className="flex items-center gap-3 w-full px-4 py-3 text-sm hover:bg-black/5 transition-colors group"
                        >
                            <FolderPlus className="w-5 h-5 text-gray-500 group-hover:text-drive-blue" />
                            <span className="font-medium">New folder</span>
                        </button>
                        <hr className="my-1 border-gray-50" />
                        <div className="relative">
                            <input
                                type="file"
                                id="file-upload"
                                className="hidden"
                                multiple
                                onChange={(e) => { onFileUpload(e.target.files); onClose(); }}
                            />
                            <label
                                htmlFor="file-upload"
                                className="flex items-center gap-3 w-full px-4 py-3 text-sm hover:bg-black/5 transition-colors cursor-pointer group"
                            >
                                <FileUp className="w-5 h-5 text-gray-500 group-hover:text-drive-blue" />
                                <span className="font-medium">File upload</span>
                            </label>
                        </div>
                        <div className="relative">
                            <input
                                type="file"
                                id="folder-upload"
                                className="hidden"
                                webkitdirectory="true"
                                mozdirectory="true"
                                onChange={(e) => { onFileUpload(e.target.files); onClose(); }}
                            />
                            <label
                                htmlFor="folder-upload"
                                className="flex items-center gap-3 w-full px-4 py-3 text-sm hover:bg-black/5 transition-colors cursor-pointer group"
                            >
                                <FolderUp className="w-5 h-5 text-gray-500 group-hover:text-drive-blue" />
                                <span className="font-medium">Folder upload</span>
                            </label>
                        </div>
                        <hr className="my-1 border-gray-50" />
                        <button
                            onClick={() => { onNewFile('doc'); onClose(); }}
                            className="flex items-center gap-3 w-full px-4 py-3 text-sm hover:bg-black/5 transition-colors group"
                        >
                            <div className="w-5 h-5 flex items-center justify-center bg-blue-600 rounded-sm">
                                <FileText className="w-3 h-3 text-white" />
                            </div>
                            <span className="font-medium">Google Docs</span>
                        </button>
                        <button
                            onClick={() => { onNewFile('sheet'); onClose(); }}
                            className="flex items-center gap-3 w-full px-4 py-3 text-sm hover:bg-black/5 transition-colors group"
                        >
                            <div className="w-5 h-5 flex items-center justify-center bg-green-600 rounded-sm">
                                <FileText className="w-3 h-3 text-white" />
                            </div>
                            <span className="font-medium">Google Sheets</span>
                        </button>
                        <button
                            onClick={() => { onNewFile('slide'); onClose(); }}
                            className="flex items-center gap-3 w-full px-4 py-3 text-sm hover:bg-black/5 transition-colors group"
                        >
                            <div className="w-5 h-5 flex items-center justify-center bg-yellow-600 rounded-sm">
                                <FileText className="w-3 h-3 text-white" />
                            </div>
                            <span className="font-medium">Google Slides</span>
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default NewButtonDropdown;
