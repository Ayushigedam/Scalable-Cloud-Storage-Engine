import { useState } from 'react';
import { Plus, HardDrive, Users, Clock, Star, Trash2, Cloud } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDrive } from '../context/DriveContext';

const SidebarItem = ({ icon: Icon, label, active, onClick, onDrop }) => (
    <button
        onClick={onClick}
        onDragOver={(e) => onDrop && e.preventDefault()}
        onDrop={(e) => {
            if (onDrop) {
                e.preventDefault();
                const itemId = e.dataTransfer.getData('itemId');
                const type = e.dataTransfer.getData('type');
                onDrop(itemId, type);
            }
        }}
        className={`flex items-center gap-3 w-full px-6 py-3 text-sm transition-colors ${active ? 'sidebar-item-active' : 'sidebar-item-hover text-drive-text'
            }`}
    >
        <Icon className="w-5 h-5" />
        <span className="font-medium">{label}</span>
    </button>
);

const Sidebar = ({ onNewClick, isOpen, onClose }) => {
    const { user } = useAuth();
    const { view, setView, setCurrentFolder, trashFile, trashFolder, storageStats, getStorageStats } = useDrive();
    const [showBreakdown, setShowBreakdown] = useState(false);

    const handleViewChange = (newView) => {
        setView(newView);
        setCurrentFolder(null);
        if (onClose) onClose();
    };

    const handleDropOnTrash = (itemId, type) => {
        if (window.confirm(`Move this ${type} to trash?`)) {
            if (type === 'file') trashFile(itemId);
            else trashFolder(itemId);
        }
    };

    const storageUsed = user?.storageUsed || 0;
    const storageLimit = user?.storageLimit || (15 * 1024 ** 3);
    const storagePercentage = (storageUsed / storageLimit) * 100;
    const storageUsedGB = (storageUsed / (1024 ** 3)).toFixed(1);

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside className={`
                w-sidebar fixed lg:relative h-[calc(100vh-64px)] flex flex-col pt-4 overflow-y-auto bg-white z-50 transition-transform duration-300
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="px-4 mb-4">
                    <button
                        onClick={onNewClick}
                        className="flex items-center gap-3 px-6 py-4 rounded-full google-shadow hover:shadow-lg transition-all bg-white border border-drive-border"
                    >
                        <div className="w-8 h-8 flex items-center justify-center">
                            <Plus className="w-8 h-8 text-drive-blue" />
                        </div>
                        <span className="font-medium">New</span>
                    </button>
                </div>

                <nav className="flex-1">
                    <SidebarItem icon={HardDrive} label="My Drive" active={view === 'mydrive'} onClick={() => handleViewChange('mydrive')} />
                    <SidebarItem icon={Users} label="Shared with me" active={view === 'shared'} onClick={() => handleViewChange('shared')} />
                    <SidebarItem icon={Clock} label="Recent" active={view === 'recent'} onClick={() => handleViewChange('recent')} />
                    <SidebarItem icon={Star} label="Starred" active={view === 'starred'} onClick={() => handleViewChange('starred')} />
                    <SidebarItem icon={Trash2} label="Trash" active={view === 'trash'} onClick={() => handleViewChange('trash')} onDrop={handleDropOnTrash} />
                </nav>

                <div
                    className="p-6 border-t border-drive-border relative group cursor-pointer hover:bg-black/5 transition-colors"
                    onClick={() => {
                        setShowBreakdown(true);
                        getStorageStats();
                    }}
                >
                    {/* Storage Breakdown Modal */}
                    {showBreakdown && storageStats && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 cursor-default">
                            <div
                                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowBreakdown(false);
                                }}
                            />
                            <div
                                className="relative w-full max-w-sm bg-white shadow-2xl rounded-3xl border border-gray-100 p-6 z-[110] animate-in fade-in zoom-in-95 duration-200"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <h3 className="text-xl font-bold mb-6 text-gray-800 border-b pb-4">Storage details</h3>
                                <div className="space-y-4">
                                    {Object.entries(storageStats).map(([category, data]) => (
                                        <div key={category} className="flex justify-between items-center text-sm">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-3 h-3 rounded-full shadow-sm ${category === 'Images' ? 'bg-blue-500' :
                                                    category === 'Videos' ? 'bg-rose-500' :
                                                        category === 'Documents' ? 'bg-emerald-500' : 'bg-gray-400'
                                                    }`} />
                                                <span className="text-gray-700 font-medium">{category}</span>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-bold text-gray-800">{formatSize(data.size)}</div>
                                                <div className="text-gray-400 text-xs">{data.count} items</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowBreakdown(false);
                                    }}
                                    className="w-full mt-8 py-3 bg-gray-50 hover:bg-gray-100 font-bold text-gray-700 hover:text-gray-900 rounded-xl transition-colors border border-gray-200"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="flex items-center gap-2 mb-2 text-drive-text">
                        <Cloud className="w-4 h-4" />
                        <span className="text-sm font-medium">Storage</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-2 shadow-inner">
                        <div
                            className="h-full bg-drive-blue transition-all duration-500"
                            style={{ width: `${Math.max(1, storagePercentage)}%` }}
                        />
                    </div>
                    <span className="text-xs text-drive-text font-medium">
                        {storageUsedGB} GB of 15 GB used
                    </span>
                    <button
                        className="block mt-4 text-drive-blue text-sm font-bold border border-drive-border px-4 py-2.5 rounded-full w-full hover:bg-blue-50 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            window.alert('Storage upgrades are not available in this demo.');
                        }}
                    >
                        Get more storage
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
