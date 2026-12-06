import { X, LogOut, UserPlus, Camera, Cloud } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const ProfileDropdown = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();

    if (!isOpen) return null;

    const storageUsed = user?.storageUsed || 0;
    const storageLimit = user?.storageLimit || (15 * 1024 ** 3);
    const storagePercentage = Math.round((storageUsed / storageLimit) * 100);
    const storageLimitGB = (storageLimit / (1024 ** 3)).toFixed(0);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/10 backdrop-blur-[1px]"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -20 }}
                    className="relative w-full max-w-[400px] bg-[#f8fafe] rounded-3xl shadow-2xl border border-gray-200 overflow-hidden shadow-black/10"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 px-6 bg-white shrink-0">
                        <div className="flex-1 text-center text-sm font-medium text-gray-600 truncate">
                            {user?.email}
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>

                    <div className="p-6 flex flex-col items-center">
                        {/* Profile Section */}
                        <div className="relative group cursor-pointer mb-2">
                            <div className="w-20 h-20 bg-drive-blue rounded-full flex items-center justify-center text-white text-3xl font-medium shadow-md">
                                {user?.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="absolute bottom-0 right-0 p-1.5 bg-white rounded-full shadow-lg border border-gray-100 group-hover:bg-gray-50 transition-colors">
                                <Camera className="w-4 h-4 text-gray-600" />
                            </div>
                        </div>

                        <h2 className="text-2xl font-normal text-gray-800 mb-4">Hi, {user?.name.split(' ')[0]}!</h2>

                        <button className="px-6 py-2 border border-gray-300 rounded-full text-sm font-medium text-drive-blue hover:bg-[#ebf3fe] hover:border-drive-blue transition-all mb-6">
                            Manage your Google Account
                        </button>

                        {/* Action Grid */}
                        <div className="grid grid-cols-2 gap-2 w-full mb-6 px-2">
                            <button className="flex items-center gap-3 p-4 bg-white rounded-l-2xl rounded-r-md hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200 group">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-drive-blue group-hover:bg-blue-50">
                                    <UserPlus className="w-5 h-5" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Add account</span>
                            </button>
                            <button
                                onClick={logout}
                                className="flex items-center gap-3 p-4 bg-white rounded-r-2xl rounded-l-md hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200 group text-left"
                            >
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-gray-600 group-hover:bg-gray-100">
                                    <LogOut className="w-5 h-5" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Sign out</span>
                            </button>
                        </div>

                        {/* Storage Info */}
                        <div className="w-full bg-white rounded-2xl p-4 flex items-center gap-3 border border-transparent hover:border-gray-200 transition-all cursor-pointer">
                            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
                                <Cloud className="w-5 h-5 text-gray-600" />
                            </div>
                            <div className="flex-1">
                                <div className="text-sm font-medium text-gray-700">
                                    {storagePercentage}% of {storageLimitGB} GB used
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-4 flex items-center justify-center gap-4 text-[11px] text-gray-500 border-t border-gray-100 bg-white">
                        <a href="#" className="hover:underline">Privacy Policy</a>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <a href="#" className="hover:underline">Terms of Service</a>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>

    );
};

export default ProfileDropdown;
