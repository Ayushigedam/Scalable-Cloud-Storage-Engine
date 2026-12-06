import { X, FileText, Calendar, HardDrive, Shield, Clock, MousePointer2, User, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

const FileInfoModal = ({ isOpen, onClose, item }) => {
    if (!isOpen || !item) return null;

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
                >
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                <FileText className="w-6 h-6" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-800">File Information</h2>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-gray-400" />
                        </button>
                    </div>

                    <div className="p-8 space-y-6">
                        <div className="space-y-4">
                            <div className="flex items-start gap-4">
                                <FileText className="w-5 h-5 text-gray-400 mt-1" />
                                <div>
                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Name</p>
                                    <p className="text-sm font-semibold text-gray-800 break-all">{item.name}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <HardDrive className="w-5 h-5 text-gray-400 mt-1" />
                                <div>
                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Size</p>
                                    <p className="text-sm font-semibold text-gray-800">{formatSize(item.size)}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <Calendar className="w-5 h-5 text-gray-400 mt-1" />
                                <div>
                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Created</p>
                                    <p className="text-sm font-semibold text-gray-800">
                                        {format(new Date(item.createdAt), 'PPPP p')}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <User className="w-5 h-5 text-gray-400 mt-1" />
                                <div>
                                    <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Owner</p>
                                    <p className="text-sm font-semibold text-gray-800">You</p>
                                </div>
                            </div>

                            <hr className="border-gray-100" />

                            <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100 space-y-3">
                                <h3 className="text-xs font-bold text-indigo-600 uppercase flex items-center gap-2">
                                    <Shield className="w-3 h-3" />
                                    Security Status
                                </h3>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 flex items-center gap-2">
                                            <Shield className={`w-3 h-3 ${item.password ? 'text-green-500' : 'text-gray-300'}`} />
                                            Password Protection
                                        </span>
                                        <span className={`font-bold ${item.password ? 'text-green-600' : 'text-gray-400'}`}>
                                            {item.password ? 'Encrypted' : 'None'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 flex items-center gap-2">
                                            <Clock className={`w-3 h-3 ${item.expiresAt ? 'text-rose-500' : 'text-gray-300'}`} />
                                            Auto-deletion
                                        </span>
                                        <span className={`font-bold ${item.expiresAt ? 'text-rose-600' : 'text-gray-400'}`}>
                                            {item.expiresAt ? format(new Date(item.expiresAt), 'MMM d, p') : 'Never'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 flex items-center gap-2">
                                            <MousePointer2 className={`w-3 h-3 ${item.oneTimeDownload ? 'text-amber-500' : 'text-gray-300'}`} />
                                            Download Limit
                                        </span>
                                        <span className={`font-bold ${item.oneTimeDownload ? 'text-amber-600' : 'text-gray-400'}`}>
                                            {item.oneTimeDownload ? 'One-time only' : 'Unlimited'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-gray-500 flex items-center gap-2">
                                            <Mic className={`w-3 h-3 ${item.voiceNoteUrl ? 'text-indigo-500' : 'text-gray-300'}`} />
                                            Voice Note
                                        </span>
                                        <span className={`font-bold ${item.voiceNoteUrl ? 'text-indigo-600' : 'text-gray-400'}`}>
                                            {item.voiceNoteUrl ? 'Attached' : 'None'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 bg-gray-50">
                        <button
                            onClick={onClose}
                            className="w-full py-3 bg-white border border-gray-200 text-sm font-bold text-gray-700 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default FileInfoModal;
