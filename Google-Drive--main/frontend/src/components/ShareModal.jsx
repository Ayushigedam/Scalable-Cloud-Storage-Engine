import { useState, useEffect } from 'react';
import { X, Users, Link as LinkIcon, Lock, MousePointer2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const ShareModal = ({ isOpen, onClose, item }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [oneTimeDownload, setOneTimeDownload] = useState(false);
    const [loading, setLoading] = useState(false);

    // Sync state when item changes
    useEffect(() => {
        if (item) {
            setOneTimeDownload(item.oneTimeDownload || false);
        }
    }, [item]);

    if (!isOpen || !item) return null;

    const handleShare = async () => {
        setLoading(true);
        try {
            if (email) {
                await api.post(`/files/${item._id}/share`, { email });
            }
            if (password || oneTimeDownload !== item.oneTimeDownload) {
                await api.patch(`/files/${item._id}/secure-settings`, {
                    password: password || null,
                    oneTimeDownload
                });
            }
            toast.success('Share settings updated successfully');
            onClose();
        } catch (err) {
            toast.error('Failed to update share settings');
        } finally {
            setLoading(false);
        }
    };

    const copyDownloadLink = () => {
        const baseUrl = window.location.origin;
        const downloadUrl = `${baseUrl}/share/${item._id}`;
        window.navigator.clipboard.writeText(downloadUrl);
        toast.success('Download link copied to clipboard');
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
                    className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
                >
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white z-10 shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Share "{item.name}"</h2>
                                <p className="text-xs text-gray-500 truncate max-w-[250px]">Manage access & security</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-gray-400" />
                        </button>
                    </div>

                    <div className="p-6 space-y-8 overflow-y-auto bg-gray-50/50">
                        {/* Core Sharing via Email */}
                        <div className="space-y-3">
                            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                                <Users className="w-4 h-4 text-blue-500" />
                                Share with App Users
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    placeholder="Enter user email address..."
                                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-medium text-sm outline-none bg-white transition-shadow shadow-sm"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            {item.sharedWith && item.sharedWith.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {item.sharedWith.map((emailItem, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold border border-blue-100 shadow-sm">
                                            {emailItem}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Link Sharing Option */}
                        <div className="space-y-3 pt-4 border-t border-gray-200">
                            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                                <LinkIcon className="w-4 h-4 text-emerald-500" />
                                Share via Link (External)
                            </label>
                            <div className="flex gap-2">
                                <div className="flex-1 px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-sm font-mono text-gray-500 truncate select-all">
                                    /share/{item._id}
                                </div>
                                <button
                                    onClick={copyDownloadLink}
                                    className="px-6 py-3 bg-white border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 hover:text-emerald-600 shadow-sm transition-all whitespace-nowrap"
                                >
                                    Copy Link
                                </button>
                            </div>
                            <p className="text-xs text-gray-500">Anyone with this link can download the file, subject to your security settings attached below.</p>
                        </div>

                        {/* Security Features */}
                        <div className="pt-4 border-t border-gray-200 space-y-4">
                            <label className="text-sm font-bold text-gray-700 uppercase tracking-wider text-xs flex items-center gap-2">
                                <Lock className="w-4 h-4" />
                                Security Settings
                            </label>

                            <div className="space-y-2">
                                <input
                                    type="password"
                                    placeholder="Set dynamic password (optional)..."
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium text-sm outline-none bg-white transition-shadow shadow-sm"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                {item.hasPassword && <p className="text-xs text-emerald-600 font-bold">This file is currently password protected.</p>}
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-500">
                                        <MousePointer2 className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">One-time Download</p>
                                        <p className="text-[10px] text-gray-500">Link expires permanently after first download</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setOneTimeDownload(!oneTimeDownload)}
                                    className={`w-12 h-6 rounded-full transition-all relative shadow-inner ${oneTimeDownload ? 'bg-amber-500' : 'bg-gray-200'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${oneTimeDownload ? 'left-7' : 'left-1'}`} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 bg-white border-t border-gray-100 flex gap-3 shrink-0">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleShare}
                            disabled={loading}
                            className="flex-1 py-3 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : 'Save & Share'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ShareModal;
