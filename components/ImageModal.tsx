
import React, { useEffect, useState } from 'react';
import { type GeneratedImage } from '../types';
import { downloadImage } from '../utils/fileUtils';
import { ChevronLeftIcon, ChevronRightIcon, XIcon, DownloadIcon, CodeBracketIcon, ClipboardIcon } from './icons';
import { motion, AnimatePresence } from 'framer-motion';

interface ImageModalProps {
    isOpen: boolean;
    onClose: () => void;
    images: GeneratedImage[];
    currentIndex: number;
    setCurrentIndex: (index: number) => void;
    articleName: string;
    addToast: (message: string, type: 'success' | 'error') => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ isOpen, onClose, images, currentIndex, setCurrentIndex, articleName, addToast }) => {
    const [showPrompt, setShowPrompt] = useState(false);
    
    useEffect(() => {
        if (!isOpen) {
            // Delay hiding the prompt to allow exit animation
            setTimeout(() => setShowPrompt(false), 300);
        }
    }, [isOpen]);

    // Hide prompt when image changes for cleaner navigation
    useEffect(() => {
        setShowPrompt(false);
    }, [currentIndex]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;
            if (e.key === 'ArrowLeft') {
                goToPrevious();
            } else if (e.key === 'ArrowRight') {
                goToNext();
            } else if (e.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, currentIndex, images.length]);

    const goToPrevious = () => {
        const isFirstImage = currentIndex === 0;
        const newIndex = isFirstImage ? images.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);
    };

    const goToNext = () => {
        const isLastImage = currentIndex === images.length - 1;
        const newIndex = isLastImage ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);
    };

    const currentImage = images[currentIndex];

    if (!currentImage) return null;

    const handleDownload = () => {
        const filename = `${articleName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${currentImage.type}_${currentIndex + 1}.png`;
        downloadImage(currentImage.src, filename);
    };
    
    const handleCopyPrompt = () => {
        if (currentImage?.prompt) {
            navigator.clipboard.writeText(currentImage.prompt);
            addToast("Prompt copied to clipboard!", 'success');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-full max-h-[90vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex-shrink-0 flex items-center justify-between p-4 border-b border-gray-200">
                             <div className="text-lg font-semibold text-gray-800">
                                {articleName} - Image {currentIndex + 1} of {images.length}
                            </div>
                            <div className="flex items-center space-x-2">
                                <button title="Show Prompt" onClick={() => setShowPrompt(!showPrompt)} className="p-2 rounded-full text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2">
                                    <CodeBracketIcon className="w-5 h-5" />
                                </button>
                                <button title="Download Image" onClick={handleDownload} className="p-2 rounded-full text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2">
                                    <DownloadIcon className="w-5 h-5" />
                                </button>
                                <button title="Close" onClick={onClose} className="p-2 rounded-full text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2">
                                    <XIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="relative flex-grow flex items-center justify-center p-4 overflow-hidden">
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={currentIndex}
                                    src={currentImage.src}
                                    alt={`Generated image ${currentIndex + 1}`}
                                    className="max-w-full max-h-full object-contain rounded-lg"
                                    initial={{ opacity: 0, x: 50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -50 }}
                                    transition={{ duration: 0.2 }}
                                />
                            </AnimatePresence>
                        </div>
                        
                        <AnimatePresence>
                        {showPrompt && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3 }}
                                className="flex-shrink-0 border-t border-gray-200"
                            >
                                <div className="p-4 relative">
                                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Generation Prompt</h4>
                                    <button onClick={handleCopyPrompt} title="Copy Prompt" className="absolute top-4 right-4 p-1.5 rounded-md text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors">
                                        <ClipboardIcon className="w-4 h-4" />
                                    </button>
                                    <pre className="text-xs text-gray-600 bg-gray-50 p-3 rounded-md whitespace-pre-wrap break-words max-h-32 overflow-y-auto font-mono">
                                        {currentImage.prompt}
                                    </pre>
                                </div>
                            </motion.div>
                        )}
                        </AnimatePresence>


                        <button onClick={goToPrevious} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/50 rounded-full shadow-md hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500">
                            <ChevronLeftIcon className="w-6 h-6 text-gray-800" />
                        </button>
                        <button onClick={goToNext} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/50 rounded-full shadow-md hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500">
                            <ChevronRightIcon className="w-6 h-6 text-gray-800" />
                        </button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ImageModal;
