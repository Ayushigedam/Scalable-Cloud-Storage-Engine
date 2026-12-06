import { X, Download, ExternalLink, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FilePreviewModal = ({ isOpen, onClose, file }) => {
    if (!isOpen || !file) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="relative bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b bg-white z-10">
                        <div className="flex items-center gap-3">
                            <FileText className="w-6 h-6 text-drive-blue" />
                            <div>
                                <h2 className="text-lg font-medium leading-tight">{file.name}</h2>
                                <p className="text-xs text-drive-text">Modified {new Date(file.updatedAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <a
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 hover:bg-black/5 rounded-full transition-colors"
                                title="Open in new tab"
                            >
                                <ExternalLink className="w-5 h-5" />
                            </a>
                            <button
                                onClick={() => window.open(file.url)}
                                className="p-2 hover:bg-black/5 rounded-full transition-colors"
                                title="Download"
                            >
                                <Download className="w-5 h-5" />
                            </button>
                            <div className="w-px h-6 bg-drive-border mx-2" />
                            <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                    </div>

                    {/* Voice Note Player */}
                    {file.voiceNoteUrl && (
                        <div className="bg-rose-50 border-b border-rose-100 p-3 px-6 flex items-center gap-4 animate-in fade-in slide-in-from-top-2">
                            <div className="w-8 h-8 bg-rose-200 rounded-full flex items-center justify-center shrink-0">
                                <span className="text-xl">🎙️</span>
                            </div>
                            <div className="flex-1 flex flex-col">
                                <span className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-1">Voice Note Context</span>
                                <audio src={file.voiceNoteUrl} controls autoPlay className="h-8 max-w-sm outline-none" />
                            </div>
                        </div>
                    )}

                    {/* Content */}
                    <div className="relative flex-1 bg-gray-100 flex items-center justify-center overflow-auto p-4">
                        {file.type.startsWith('image') ? (
                            <img
                                src={file.url}
                                alt={file.name}
                                className="max-w-full max-h-full object-contain shadow-lg rounded-sm"
                            />
                        ) : file.type === 'application/pdf' ? (
                            <iframe
                                src={`${file.url}#toolbar=0`}
                                className="w-full h-full border-none rounded-sm shadow-inner bg-white"
                                title={file.name}
                            />
                        ) : (
                            <div className="bg-white p-12 rounded-2xl shadow-xl text-center max-w-md">
                                <FileText className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                                <h3 className="text-xl font-medium mb-2">No preview available</h3>
                                <p className="text-drive-text text-sm">Download the file to view its content.</p>
                                <button
                                    onClick={() => window.open(file.url)}
                                    className="mt-6 px-6 py-2 bg-drive-blue text-white rounded-full font-medium hover:bg-opacity-90 transition-all"
                                >
                                    Download File
                                </button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default FilePreviewModal;
