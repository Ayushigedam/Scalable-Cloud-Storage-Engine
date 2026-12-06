import { Search, HelpCircle, Settings, Grid, List, Menu as MenuIcon, User } from 'lucide-react';
import { useDrive } from '../context/DriveContext';
import { useAuth } from '../context/AuthContext';
import { useState, useRef, useEffect } from 'react';
import ProfileDropdown from './ProfileDropdown';

const Header = ({ onMenuClick }) => {
    const { viewMode, setViewMode, searchContent } = useDrive();
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const profileRef = useRef();

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        searchContent(e.target.value);
    };

    return (
        <header className="h-16 border-b border-drive-border flex items-center justify-between px-4 bg-white sticky top-0 z-10">
            <div className="flex items-center gap-2 lg:w-sidebar">
                <button onClick={onMenuClick} className="lg:hidden p-2 hover:bg-black/5 rounded-full">
                    <MenuIcon className="w-6 h-6 text-drive-text" />
                </button>
                <img src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg" alt="Logo" className="w-8 h-8" />
                <span className="text-xl text-drive-text hidden sm:block">Drive</span>
            </div>

            <div className="flex-1 max-w-3xl flex items-center bg-drive-sidebar rounded-lg px-3 py-2 gap-3 focus-within:bg-white focus-within:shadow-md border border-transparent focus-within:border-drive-border transition-all mx-4">
                <Search className="w-5 h-5 text-drive-text" />
                <input
                    type="text"
                    placeholder="Search in Drive"
                    className="bg-transparent border-none outline-none w-full text-base"
                    value={searchTerm}
                    onChange={handleSearch}
                />
            </div>

            <div className="flex items-center gap-4 relative" ref={profileRef}>
                <div className="flex items-center gap-2 border-r pr-4 border-drive-border hidden md:flex">
                    <button
                        onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                        className="p-2 hover:bg-black/5 rounded-full transition-colors"
                        title={viewMode === 'grid' ? 'List view' : 'Grid view'}
                    >
                        {viewMode === 'grid' ? <List className="w-5 h-5" /> : <Grid className="w-5 h-5" />}
                    </button>
                    <button className="p-2 hover:bg-black/5 rounded-full"><HelpCircle className="w-5 h-5" /></button>
                    <button className="p-2 hover:bg-black/5 rounded-full"><Settings className="w-5 h-5" /></button>
                </div>

                <div
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="w-10 h-10 bg-drive-blue rounded-full flex items-center justify-center text-white font-medium cursor-pointer ring-4 ring-transparent hover:ring-black/5 transition-all"
                >
                    {user?.name.charAt(0).toUpperCase() || 'U'}
                </div>

                <ProfileDropdown isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
            </div>
        </header>
    );
};

export default Header;
