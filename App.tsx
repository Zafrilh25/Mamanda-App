
import React, { useState, useReducer, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ImageModal from './components/ImageModal';
import { AGE_CATEGORIES, GENDERS, SIZES, MAX_FILE_SIZE, ACCEPTED_IMAGE_TYPES, GENERATION_LIMIT, ASPECT_RATIOS } from './constants';
import { type FormData, type GeneratedImage, type Size, type SizeDetail, type Toast, type AspectRatio } from './types';
import useImageGeneration from './hooks/useImageGeneration';
import { DownloadIcon, EyeIcon, SparklesIcon, FileIcon, XIcon, ImagePlaceholderIcon, UploadIcon } from './components/icons';
import { downloadImagesAsZip } from './utils/fileUtils';
import { motion, AnimatePresence } from 'framer-motion';

type FormAction =
    | { type: 'SET_FIELD'; field: keyof Omit<FormData, 'sizeChart' | 'selectedSizes'>; value: any }
    | { type: 'TOGGLE_SIZE'; size: Size }
    | { type: 'SET_SIZE_DETAIL'; size: Size; field: keyof SizeDetail; value: string };

const initialFormData: FormData = {
    productImage: null,
    articleName: 'Kemeja Flanel Pria',
    gender: 'Male',
    ageCategory: 'Dewasa Muda (Young Adult)',
    useHijab: false,
    sizeChart: {},
    selectedSizes: ['S', 'M', 'L'],
    useWatermark: false,
    watermarkImage: null,
    aspectRatio: '3:4',
};

const formReducer = (state: FormData, action: FormAction): FormData => {
    switch (action.type) {
        case 'SET_FIELD':
            return { ...state, [action.field]: action.value };
        case 'TOGGLE_SIZE': {
            const selectedSizes = state.selectedSizes.includes(action.size)
                ? state.selectedSizes.filter(s => s !== action.size)
                : [...state.selectedSizes, action.size];
            const sizeChart = { ...state.sizeChart };
            if (!selectedSizes.includes(action.size)) {
                delete sizeChart[action.size];
            } else if (!sizeChart[action.size]) {
                sizeChart[action.size] = { ld: '', p: '', harga: '' };
            }
            return { ...state, selectedSizes, sizeChart };
        }
        case 'SET_SIZE_DETAIL': {
            return {
                ...state,
                sizeChart: {
                    ...state.sizeChart,
                    [action.size]: {
                        ...state.sizeChart[action.size]!,
                        [action.field]: action.value,
                    },
                },
            };
        }
        default:
            return state;
    }
};


const App: React.FC = () => {
    const [formData, dispatch] = useReducer(formReducer, initialFormData);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [watermarkPreviewUrl, setWatermarkPreviewUrl] = useState<string | null>(null);
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback((message: string, type: 'success' | 'error') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 5000);
    }, []);

    const { isLoading, generatedImages, sessionCount, generate } = useImageGeneration(addToast);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'productImage' | 'watermarkImage') => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > MAX_FILE_SIZE) {
                addToast(`File size should not exceed ${MAX_FILE_SIZE / 1024 / 1024}MB`, 'error');
                return;
            }
            if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
                addToast(`Invalid file type. Please use JPG or PNG.`, 'error');
                return;
            }
            dispatch({ type: 'SET_FIELD', field, value: file });
            const reader = new FileReader();
            reader.onloadend = () => {
                if(field === 'productImage') setPreviewUrl(reader.result as string);
                else setWatermarkPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        generate(formData);
    };

    const openModal = (index: number) => {
        setCurrentImageIndex(index);
        setIsModalOpen(true);
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
            <Header />
            <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
                <section className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
                        Ubah Foto Produkmu Jadi
                    </h1>
                    <h2 className="text-4xl md:text-5xl font-bold text-cyan-500 tracking-tight">
                        Katalog Profesional
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600">
                        Cukup upload foto produk, Mamanda App akan membuatkan 5 gambar katalog siap pakai dengan AI.
                    </p>
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Form Panel */}
                    <div className="lg:col-span-4">
                        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg space-y-6 sticky top-24">
                            <FileInput id="product-image" label="1. Upload Foto Produk" previewUrl={previewUrl} onFileChange={(e) => handleFileChange(e, 'productImage')} onClear={() => { dispatch({type: 'SET_FIELD', field: 'productImage', value: null}); setPreviewUrl(null); }}/>
                            
                            <InputField id="article-name" label="2. Nama Artikel" value={formData.articleName} onChange={(e) => dispatch({type: 'SET_FIELD', field: 'articleName', value: e.target.value})} />

                            <SelectField 
                                id="aspect-ratio" 
                                label="Aspect Ratio (Portraits & Flatlay)" 
                                value={formData.aspectRatio} 
                                onChange={(e) => dispatch({type: 'SET_FIELD', field: 'aspectRatio', value: e.target.value as AspectRatio})} 
                                options={ASPECT_RATIOS} 
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <SelectField id="gender" label="Gender" value={formData.gender} onChange={(e) => dispatch({type: 'SET_FIELD', field: 'gender', value: e.target.value})} options={GENDERS} />
                                <SelectField id="age" label="Kategori Umur" value={formData.ageCategory} onChange={(e) => dispatch({type: 'SET_FIELD', field: 'ageCategory', value: e.target.value})} options={AGE_CATEGORIES} />
                            </div>

                            <Checkbox id="hijab" label="Model Menggunakan Hijab" checked={formData.useHijab} onChange={(e) => dispatch({type: 'SET_FIELD', field: 'useHijab', value: e.target.checked})} />
                           
                            {/* Size Chart Section */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-700 mb-2">3. Size Chart (Opsional)</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    {SIZES.map(size => (
                                        <button type="button" key={size} onClick={() => dispatch({type: 'TOGGLE_SIZE', size})} className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${formData.selectedSizes.includes(size) ? 'bg-cyan-500 text-white border-cyan-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
                                            {size}
                                        </button>
                                    ))}
                                </div>
                                <AnimatePresence>
                                {formData.selectedSizes.length > 0 && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 space-y-3 overflow-hidden">
                                        {SIZES.filter(s => formData.selectedSizes.includes(s)).map(size => (
                                            <div key={size} className="grid grid-cols-7 gap-2 items-center">
                                                <span className="col-span-1 text-sm font-medium text-gray-700">{size}</span>
                                                <input type="text" placeholder="LD" value={formData.sizeChart[size]?.ld || ''} onChange={(e) => dispatch({type:'SET_SIZE_DETAIL', size, field: 'ld', value: e.target.value})} className="col-span-2 w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500" />
                                                <input type="text" placeholder="P" value={formData.sizeChart[size]?.p || ''} onChange={(e) => dispatch({type:'SET_SIZE_DETAIL', size, field: 'p', value: e.target.value})} className="col-span-2 w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500" />
                                                <input type="text" placeholder="Harga" value={formData.sizeChart[size]?.harga || ''} onChange={(e) => dispatch({type:'SET_SIZE_DETAIL', size, field: 'harga', value: e.target.value})} className="col-span-2 w-full text-sm border-gray-300 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500" />
                                            </div>
                                        ))}
                                    </motion.div>
                                )}
                                </AnimatePresence>
                            </div>

                            <Checkbox id="watermark" label="Gunakan Watermark" checked={formData.useWatermark} onChange={(e) => dispatch({type: 'SET_FIELD', field: 'useWatermark', value: e.target.checked})} />
                            
                            <AnimatePresence>
                            {formData.useWatermark && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                    <FileInput id="watermark-image" label="Upload Logo Watermark" previewUrl={watermarkPreviewUrl} onFileChange={(e) => handleFileChange(e, 'watermarkImage')} onClear={() => { dispatch({type: 'SET_FIELD', field: 'watermarkImage', value: null}); setWatermarkPreviewUrl(null); }} small />
                                </motion.div>
                            )}
                            </AnimatePresence>

                            <button type="submit" disabled={isLoading || sessionCount >= GENERATION_LIMIT} className="w-full flex justify-center items-center gap-2 bg-cyan-500 text-white font-semibold py-3 px-4 rounded-xl shadow-md hover:bg-cyan-600 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none">
                                {isLoading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <SparklesIcon className="w-5 h-5" />
                                        Generate ({GENERATION_LIMIT - sessionCount} left)
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Gallery Panel */}
                    <div className="lg:col-span-8">
                        <div className="bg-white p-6 rounded-2xl shadow-lg min-h-[600px] flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-gray-800">Hasil Katalog</h2>
                                {generatedImages.length > 0 && (
                                    <button onClick={() => downloadImagesAsZip(generatedImages, formData.articleName)} className="flex items-center gap-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-3 rounded-lg transition-colors">
                                        <DownloadIcon className="w-4 h-4" />
                                        Download All (.zip)
                                    </button>
                                )}
                            </div>
                            
                            {isLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 flex-grow">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <div key={i} className="aspect-[2/3] bg-gray-200 rounded-2xl animate-pulse"></div>
                                    ))}
                                </div>
                            ) : generatedImages.length === 0 ? (
                                <div className="flex-grow flex flex-col items-center justify-center text-center text-gray-500 p-8">
                                    <ImagePlaceholderIcon className="w-24 h-24 text-gray-300 mb-4"/>
                                    <h3 className="text-lg font-semibold text-gray-700">Your AI-generated catalog will appear here.</h3>
                                    <p className="max-w-xs">Fill out the form on the left and click "Generate" to start.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                    {generatedImages.map((image, index) => (
                                        <motion.div 
                                            key={image.id} 
                                            className="group relative aspect-auto bg-gray-100 rounded-2xl overflow-hidden shadow-md"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            <img src={image.src} alt={`Generated image ${index + 1}`} className="w-full h-full object-cover"/>
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                                                <button onClick={() => openModal(index)} className="p-3 bg-white/80 rounded-full backdrop-blur-sm hover:bg-white transition-colors transform hover:scale-110">
                                                    <EyeIcon className="w-6 h-6 text-gray-900" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />

            <ImageModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} images={generatedImages} currentIndex={currentImageIndex} setCurrentIndex={setCurrentImageIndex} articleName={formData.articleName} addToast={addToast} />
            
            {/* Toast Container */}
            <div className="fixed bottom-5 right-5 z-50 space-y-3">
                <AnimatePresence>
                {toasts.map(toast => (
                     <motion.div
                        key={toast.id}
                        layout
                        initial={{ opacity: 0, y: 50, scale: 0.3 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                        className={`px-4 py-3 rounded-lg shadow-lg text-white font-medium ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}
                    >
                        {toast.message}
                    </motion.div>
                ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

// Helper Components for Form
const InputField: React.FC<{id: string, label: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void}> = ({id, label, value, onChange}) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <input type="text" id={id} value={value} onChange={onChange} required className="w-full border-gray-300 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500" />
    </div>
);

const SelectField: React.FC<{id: string, label: string, value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, options: readonly string[]}> = ({id, label, value, onChange, options}) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <select id={id} value={value} onChange={onChange} className="w-full border-gray-300 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500">
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);

const Checkbox: React.FC<{id: string, label: string, checked: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void}> = ({id, label, checked, onChange}) => (
    <div className="flex items-center">
        <input id={id} type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500" />
        <label htmlFor={id} className="ml-2 block text-sm text-gray-900">{label}</label>
    </div>
);

const FileInput: React.FC<{id: string, label: string, previewUrl: string | null, onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void, onClear: () => void, small?: boolean}> = ({id, label, previewUrl, onFileChange, onClear, small = false}) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        {previewUrl ? (
            <div className="relative">
                <img src={previewUrl} alt="Preview" className={`w-full rounded-lg object-cover ${small ? 'h-24' : 'h-48'}`} />
                <button type="button" onClick={onClear} className="absolute top-2 right-2 p-1.5 bg-white/70 rounded-full text-gray-700 hover:bg-white transition-colors">
                    <XIcon className="w-4 h-4"/>
                </button>
            </div>
        ) : (
            <label htmlFor={id} className={`flex flex-col items-center justify-center w-full ${small ? 'h-24' : 'h-48'} border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors`}>
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadIcon className="w-8 h-8 mb-2 text-gray-500" />
                    <p className="mb-2 text-sm text-gray-500 text-center"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-gray-500 text-center">PNG, JPG (MAX. 10MB)</p>
                </div>
                <input id={id} type="file" className="hidden" onChange={onFileChange} accept="image/png, image/jpeg"/>
            </label>
        )}
    </div>
);

export default App;
