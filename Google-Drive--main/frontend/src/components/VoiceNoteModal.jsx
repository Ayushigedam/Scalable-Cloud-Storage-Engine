import { useState, useRef, useEffect } from 'react';
import { X, Mic, Square, Trash2, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDrive } from '../context/DriveContext';

const VoiceNoteModal = ({ isOpen, onClose, file }) => {
    const { uploadVoiceNote } = useDrive();
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [audioUrl, setAudioUrl] = useState(null);
    const [recordingTime, setRecordingTime] = useState(0);

    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const timerRef = useRef(null);

    useEffect(() => {
        if (!isOpen) {
            stopRecording();
            setAudioBlob(null);
            setAudioUrl(null);
            setRecordingTime(0);
        }
    }, [isOpen]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                setAudioUrl(URL.createObjectURL(blob));
                chunksRef.current = [];
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);

            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (err) {
            console.error('Error accessing microphone', err);
            alert('Unable to access microphone. Please check permissions.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
            setIsRecording(false);
            clearInterval(timerRef.current);
        }
    };

    const handleSave = () => {
        if (audioBlob) {
            uploadVoiceNote(file._id, audioBlob);
            onClose();
        }
    };

    const handleDiscard = () => {
        setAudioBlob(null);
        setAudioUrl(null);
        setRecordingTime(0);
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    if (!isOpen || !file) return null;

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
                    className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden text-center p-8"
                >
                    <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
                        <X className="w-5 h-5" />
                    </button>

                    <h2 className="text-xl font-bold text-gray-800 mb-2">Voice Note</h2>
                    <p className="text-sm text-gray-500 mb-8 truncate px-4">{file.name}</p>

                    {!audioUrl ? (
                        <div className="flex flex-col items-center gap-6">
                            <div className="text-3xl font-mono font-light text-gray-800">
                                {formatTime(recordingTime)}
                            </div>

                            {!isRecording ? (
                                <button
                                    onClick={startRecording}
                                    className="w-20 h-20 bg-rose-50 hover:bg-rose-100 border-2 border-rose-500 rounded-full flex items-center justify-center transition-all group cursor-pointer"
                                    title="Start Recording"
                                >
                                    <Mic className="w-8 h-8 text-rose-500 group-hover:scale-110 transition-transform" />
                                </button>
                            ) : (
                                <button
                                    onClick={stopRecording}
                                    className="w-20 h-20 bg-rose-500 hover:bg-rose-600 rounded-full flex items-center justify-center transition-all animate-pulse shadow-lg shadow-rose-500/30 cursor-pointer"
                                    title="Stop Recording"
                                >
                                    <Square className="w-6 h-6 text-white fill-current cursor-pointer" />
                                </button>
                            )}
                            <p className="text-xs font-bold text-gray-400 tracking-wider uppercase">
                                {isRecording ? 'Recording...' : 'Tap to Record'}
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-6 w-full mt-4">
                            <audio src={audioUrl} controls className="w-full h-10 outline-none" />

                            <div className="flex gap-4 w-full">
                                <button
                                    onClick={handleDiscard}
                                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold text-gray-600 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Discard
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="flex-1 py-3 bg-green-500 hover:bg-green-600 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-colors shadow-lg shadow-green-500/30 cursor-pointer"
                                >
                                    <Send className="w-4 h-4" />
                                    Save
                                </button>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default VoiceNoteModal;
