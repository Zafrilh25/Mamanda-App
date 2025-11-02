import { useState, useCallback } from 'react';
import { type FormData, type GeneratedImage } from '../types';
import { describeImage, generateImageWithImagen, generateSizeChartImage } from '../services/geminiService';
import { GENERATION_LIMIT } from '../constants';

const useImageGeneration = (addToast: (message: string, type: 'success' | 'error') => void) => {
    const [isLoading, setIsLoading] = useState(false);
    const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
    const [sessionCount, setSessionCount] = useState(0);

    const generatePrompts = (formData: FormData, clothingDescription: string): { imagenPrompts: string[], sizeChartPrompt: string } => {
        const { articleName, gender, ageCategory, useHijab, sizeChart, selectedSizes, useWatermark } = formData;
        const hijabOption = useHijab ? 'hijab-wearing' : '';
        const ageGenderString = `${ageCategory} ${gender} Indonesian ${hijabOption}`.trim();

        const watermarkFullInstruction = "If watermark is uploaded, include the **exact logo** as a subtle, semi-transparent watermark at the bottom-right corner of the image. The watermark should be legible and maintain its original design and proportions, blending seamlessly with the overall aesthetic.";

        // Prompts for Imagen (Portraits & Flat Lay)
        const watermarkInstruction = useWatermark ? watermarkFullInstruction : "";
        
        // Dynamic negative prompt for portraits
        const portraitNegativePrompt = `harsh shadows, busy background, overexposure, unrealistic anatomy, cartoon, text, ${useWatermark ? '' : 'watermark,'} mismatched outfit`;
        
        const portraitBasePrompt = `Create an ultra-photorealistic cinematic editorial fashion portrait. The subject is a realistic ${ageGenderString} wearing ${clothingDescription}. Setting: A professional photo studio with a plain, seamless, solid light-gray background (#f0f0f0). Aesthetic: Dreamy, cinematic Korean editorial. Soft daylight, pastel tones, airy mood. Lighting: Soft diffused daylight, 45° key light from camera-left, gentle fill from the right, creamy smooth shadows. Camera: 85mm lens, f/2.8, ISO 100. Color Palette: Muted neutrals and pastel tones, light-gray background consistent across all variations. Creative Direction: Act as an art director for a fashion campaign. Produce unique but cohesive shots that feel part of one editorial session. ${watermarkInstruction} Negative prompt: ${portraitNegativePrompt}.`;
        
        const portraitPrompts = [
            `${portraitBasePrompt} Pose: Full-body shot, looking confidently at the camera.`,
            `${portraitBasePrompt} Pose: Three-quarter shot, slightly turned away, with a gentle smile.`,
            `${portraitBasePrompt} Pose: Half-body close-up, focusing on the details of the upper garment, expressive face.`,
        ];
        
        // Dynamic negative prompt for flat lay
        const flatLayNegativePrompt = `person, harsh light, dark tones, clutter, cartoon, watermark over product, wrong background, text, ${useWatermark ? '' : 'watermark,'}`;

        const flatLayPrompt = `Create an ultra-photorealistic fashion product flat lay photography of ${clothingDescription}, arranged neatly on a plain, seamless, solid light-gray background (#f0f0f0). Props: You may add 1-2 minimal, color-coordinated accessories (e.g., sunglasses, watch, plant) that complement the product. Lighting: Bright, diffused daylight, soft shadows. Camera: Overhead top-down shot, 50mm lens, f/5.6-f/8, ISO 100. ${watermarkInstruction} Aesthetic: Clean, bright, airy, minimalist editorial. Color Palette: Neutral with soft desaturation, consistent light-gray background. Negative prompt: ${flatLayNegativePrompt}.`;
        
        const imagenPrompts = [...portraitPrompts, flatLayPrompt];
        
        // Prompt for Gemini Flash Image (Size Chart)
        const sizeChartDetails = selectedSizes
            .map(size => {
                const details = sizeChart[size];
                if (!details) return '';
                return `    - **${size}**: LD: ${details.ld}, P: ${details.p}, Harga: ${details.harga}`;
            })
            .filter(Boolean)
            .join('\n');
        
        const watermarkSizeChart = useWatermark ? watermarkFullInstruction : '';
        const sizeChartPrompt = `Create an ultra-photorealistic fashion catalog photo. The subject is a realistic ${ageGenderString} wearing the exact outfit from the uploaded product photo, smiling naturally. Background: Plain seamless solid light-gray (#f0f0f0). Include: - Article name: "${articleName}" (top-right area, stylish handwritten font) - Size chart table on the right side with the following categories: \n${sizeChartDetails}\n Pose: Full-body, slightly angled, relaxed confident expression. Lighting: Soft diffused daylight, even exposure. Camera: 85mm lens, f/2.8, ISO 100, 2:3 ratio. Color Palette: Neutral pastel, consistent light-gray background. ${watermarkSizeChart} Negative prompt: background variation, harsh contrast, blurred text, distorted table, cartoon, watermark blocking product.`;

        return { imagenPrompts, sizeChartPrompt };
    };

    const generate = useCallback(async (formData: FormData) => {
        if (!formData.productImage) {
            addToast("Please upload a product photo.", 'error');
            return;
        }
        if (sessionCount >= GENERATION_LIMIT) {
            addToast("You have reached the generation limit for this session.", 'error');
            return;
        }

        setIsLoading(true);
        setGeneratedImages([]);

        try {
            addToast("Analyzing product image...", 'success');
            const clothingDescription = await describeImage(formData.productImage!);
            
            addToast("Generating catalog images... (this may take a minute)", 'success');
            const { imagenPrompts, sizeChartPrompt } = generatePrompts(formData, clothingDescription);

            const imagenPromises = imagenPrompts.map((prompt, index) => 
                generateImageWithImagen(prompt, formData.aspectRatio)
                    .then(src => ({
                        id: `${Date.now()}-imagen-${index}`,
                        src,
                        prompt,
                        type: index < 3 ? 'portrait' : 'flatlay'
                    } as GeneratedImage))
            );
            
            const sizeChartPromise = generateSizeChartImage(sizeChartPrompt, formData.productImage!, formData.watermarkImage)
                .then(src => ({
                    id: `${Date.now()}-sizechart`,
                    src,
                    prompt: sizeChartPrompt,
                    type: 'sizechart'
                } as GeneratedImage));

            const imagenResults = await Promise.all(imagenPromises);
            const sizeChartResult = await sizeChartPromise;
            
            setGeneratedImages([...imagenResults, sizeChartResult]);
            setSessionCount(prev => prev + 1);
            addToast("Catalog images generated successfully!", 'success');

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            addToast(errorMessage, 'error');
            setGeneratedImages([]);
        } finally {
            setIsLoading(false);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionCount, addToast]);

    return { isLoading, generatedImages, sessionCount, generate };
};

export default useImageGeneration;