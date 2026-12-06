import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Download, Shield, FileText, Lock, MousePointer2, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const SharedDownload = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [fileInfo, setFileInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [password, setPassword] = useState('');
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        const fetchFileInfo = async () => {
            const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
            try {
                const { data } = await axios.get(`${baseUrl}/files/${id}/public-info`);
                setFileInfo(data);
            } catch (err) {
                if (err.response?.status === 410) {
                    setError('This link has expired or reached its download limit.');
                } else {
                    setError('File not found or link is invalid.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchFileInfo();
    }, [id]);

    const handleDownload = () => {
        if (!fileInfo) return;

        if (fileInfo.hasPassword && !password) {
            toast.error('Please enter the password to download.');
            return;
        }

        setDownloading(true);
        const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
        const downloadUrl = `${baseUrl}/files/${id}/download${password ? `?password=${encodeURIComponent(password)}` : ''}`;

        // Use a hidden iframe or temporary link to initiate download so we don't leave the page completely
        // If it's a redirect, window.open is usually okay, but we might want to navigate
        window.location.href = downloadUrl;

        // Wait a bit, if it was one-time download we might want to refresh info or show a message
        setTimeout(() => {
            setDownloading(false);
            if (fileInfo.oneTimeDownload) {
                toast.success('Download started. This link is now expired.');
                setFileInfo(null);
                setError('This link has expired or reached its download limit.');
            }
        }, 1500);
    };

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-gray-100 animate-in fade-in slide-in-from-bottom-4">
                    <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <AlertCircle className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Link Unavailable</h2>
                    <p className="text-gray-500 mb-8">{error}</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo/Header */}
                <div className="flex items-center justify-center gap-3 mb-8">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg" alt="Drive" className="w-8 h-8" />
                    <span className="text-xl font-medium text-gray-600">Google Drive Clone</span>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-8">
                    {/* Header */}
                    <div className="p-8 text-center border-b border-gray-50 bg-gradient-to-b from-blue-50/50 to-white">
                        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm shadow-blue-200 rotate-3">
                            <FileText className="w-8 h-8 -rotate-3" />
                        </div>
                        <h1 className="text-xl font-bold text-gray-800 mb-1 truncate px-4" title={fileInfo.name}>
                            {fileInfo.name}
                        </h1>
                        <p className="text-sm font-medium text-gray-400">
                            Secure File • {formatSize(fileInfo.size)}
                        </p>
                    </div>

                    <div className="p-8 space-y-6">
                        {/* Status indicators */}
                        <div className="flex justify-center gap-4">
                            {fileInfo.hasPassword && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full border border-indigo-100">
                                    <Lock className="w-3.5 h-3.5" />
                                    Password Protected
                                </div>
                            )}
                            {fileInfo.oneTimeDownload && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-600 text-xs font-bold rounded-full border border-amber-100">
                                    <MousePointer2 className="w-3.5 h-3.5" />
                                    One-time Download
                                </div>
                            )}
                            {!fileInfo.hasPassword && !fileInfo.oneTimeDownload && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-full border border-emerald-100">
                                    <Shield className="w-3.5 h-3.5" />
                                    Verified Secure
                                </div>
                            )}
                        </div>

                        {/* Password Input */}
                        {fileInfo.hasPassword && (
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-1">
                                    Enter Password to decrypt
                                </label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-center tracking-widest text-lg font-mono shadow-inner"
                                />
                            </div>
                        )}

                        <button
                            onClick={handleDownload}
                            disabled={downloading || (fileInfo.hasPassword && !password)}
                            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                        >
                            <Download className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                            {downloading ? 'Preparing Download...' : 'Download File'}
                        </button>
                    </div>
                </div>

                <p className="text-center text-xs text-gray-400 mt-8">
                    Shared securely via Google Drive Clone
                </p>
            </div>
        </div>
    );
};

export default SharedDownload;
