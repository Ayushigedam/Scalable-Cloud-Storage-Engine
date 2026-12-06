import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import DriveArea from '../components/DriveArea';
import NewFolderModal from '../components/NewFolderModal';
import NewButtonDropdown from '../components/NewButtonDropdown';
import { useDrive } from '../context/DriveContext';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';

const DrivePage = () => {
    const { fetchContent, currentFolder, createFolder, uploadFile, createBlankFile } = useDrive();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        fetchContent(currentFolder);
    }, [fetchContent, currentFolder]);

    const onDrop = (acceptedFiles) => {
        acceptedFiles.forEach(file => {
            uploadFile(file, currentFolder);
        });
    };

    const handleManualUpload = (files) => {
        Array.from(files).forEach(file => {
            uploadFile(file, currentFolder);
        });
    };

    const handleNewFile = (type) => {
        const name = window.prompt(`Enter name for new ${type}:`, `Untitled ${type}`);
        if (name) {
            createBlankFile(name, type, currentFolder);
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, noClick: true });

    const handleCreateFolder = (name) => {
        createFolder(name, currentFolder);
        setIsModalOpen(false);
    };

    return (
        <div {...getRootProps()} className="h-screen flex flex-col bg-white overflow-hidden">
            <input {...getInputProps()} />
            <Header onMenuClick={() => setIsSidebarOpen(true)} />
            <div className="flex flex-1 overflow-hidden relative">
                <Sidebar
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                    onNewClick={() => { setIsDropdownOpen(!isDropdownOpen); setIsSidebarOpen(false); }}
                />
                <DriveArea />

                <NewButtonDropdown
                    isOpen={isDropdownOpen}
                    onClose={() => setIsDropdownOpen(false)}
                    onNewFolder={() => setIsModalOpen(true)}
                    onFileUpload={handleManualUpload}
                    onNewFile={handleNewFile}
                />

                <AnimatePresence>
                    {isDragActive && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-x-0 bottom-0 top-0 left-sidebar bg-drive-blue/10 border-2 border-dashed border-drive-blue z-[100] flex items-center justify-center backdrop-blur-[2px]"
                        >
                            <div className="bg-white p-10 rounded-3xl shadow-2xl text-center border border-drive-blue/20">
                                <div className="w-24 h-24 bg-drive-blue/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <motion.img
                                        animate={{ y: [0, -10, 0] }}
                                        transition={{ repeat: Infinity, duration: 1.5 }}
                                        src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg"
                                        className="w-14 h-14"
                                        alt="Drive"
                                    />
                                </div>
                                <h2 className="text-2xl font-bold text-drive-blue mb-2">Drop files to upload</h2>
                                <p className="text-drive-text">to My Drive</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <NewFolderModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onCreate={handleCreateFolder}
            />
        </div>
    );
};

export default DrivePage;
