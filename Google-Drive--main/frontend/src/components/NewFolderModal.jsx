import { useState } from 'react';
import { X } from 'lucide-react';

const NewFolderModal = ({ isOpen, onClose, onCreate }) => {
    const [name, setName] = useState('Untitled folder');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-lg w-96 shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="text-xl font-medium">New folder</h2>
                    <button onClick={onClose}><X className="w-5 h-5 text-drive-text" /></button>
                </div>
                <div className="p-6">
                    <input
                        autoFocus
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full p-2 border border-drive-blue rounded-md outline-none focus:ring-1 focus:ring-drive-blue"
                        onKeyDown={(e) => e.key === 'Enter' && onCreate(name)}
                    />
                </div>
                <div className="flex justify-end gap-3 p-4 bg-gray-50">
                    <button onClick={onClose} className="px-5 py-2 text-drive-text hover:bg-black/5 rounded font-medium">Cancel</button>
                    <button onClick={() => onCreate(name)} className="px-5 py-2 text-drive-blue hover:bg-drive-hover rounded font-medium">Create</button>
                </div>
            </div>
        </div>
    );
};

export default NewFolderModal;
