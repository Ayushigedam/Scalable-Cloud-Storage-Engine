import { useState } from 'react';
import { X, Shield, Clock, MousePointer2, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const SecureSettingsModal = ({ isOpen, onClose, item }) => {
    const [password, setPassword] = useState('');
    const [expiresAt, setExpiresAt] = useState('');
    const [oneTimeDownload, setOneTimeDownload] = useState(false);
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSave = async () => {
        setLoading(true);
        try {
            await api.patch(`/files/${item._id}/secure-settings`, {
                password: password || null,
                expiresAt: expiresAt || null,
                oneTimeDownload
            });
            toast.success('Security settings updated');
            onClose();
        } catch (err) {
            toast.error('Failed to update settings');
        } finally {
            setLoading(false);
        }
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
                            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                <Shield className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Secure Settings</h2>
                                <p className="text-xs text-gray-500 truncate max-w-[200px]">{item.name}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-gray-400" />
                        </button>
                    </div>

                    <div className="p-8 space-y-6">
                        {/* Password Protection */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Lock className="w-4 h-4 text-indigo-500" />
                                Password Protection
                            </label>
                            <input
                                type="password"
                                placeholder="Enter password (leave blank to remove)"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-sm"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        {/* Expiration */}
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <Clock className="w-4 h-4 text-rose-500" />
                                Auto-delete after
                            </label>
                            <input
                                type="datetime-local"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all text-sm"
                                value={expiresAt}
                                onChange={(e) => setExpiresAt(e.target.value)}
                            />
                            <p className="text-[10px] text-gray-400">The file will be permanently deleted after this time.</p>
                        </div>

                        {/* One-time Download */}
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-amber-500 shadow-sm">
                                    <MousePointer2 className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800">One-time Download</p>
                                    <p className="text-[10px] text-gray-500">Link expires after first download</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setOneTimeDownload(!oneTimeDownload)}
                                className={`w-12 h-6 rounded-full transition-all relative ${oneTimeDownload ? 'bg-indigo-600' : 'bg-gray-300'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${oneTimeDownload ? 'left-7' : 'left-1'}`} />
                            </button>
                        </div>
                    </div>

                    <div className="p-6 bg-gray-50 flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="flex-1 py-3 bg-indigo-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default SecureSettingsModal;
