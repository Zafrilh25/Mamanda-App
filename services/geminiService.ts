
import { GoogleGenAI, Modality } from "@google/genai";
import { fileToBase64 } from "../utils/fileUtils";
import { type AspectRatio } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

interface ImagePart {
    inlineData: {
        mimeType: string;
        data: string;
    };
}

export const generateSizeChartImage = async (
    prompt: string,
    productImageFile: File,
    watermarkImageFile?: File | null
): Promise<string> => {
    try {
        const productImageBase64 = await fileToBase64(productImageFile);

        const parts: (ImagePart | { text: string })[] = [
            { text: prompt },
            {
                inlineData: {
                    mimeType: productImageFile.type,
                    data: productImageBase64,
                },
            },
        ];
        
        if (watermarkImageFile) {
            const watermarkImageBase64 = await fileToBase64(watermarkImageFile);
            parts.push({ text: "Use the following image as a watermark logo, placing it subtly in the bottom-right corner." });
            parts.push({
                inlineData: {
                    mimeType: watermarkImageFile.type,
                    data: watermarkImageBase64,
                },
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
            }
        }
        
        throw new Error("No image data found in Gemini response for size chart.");

    } catch (error) {
        console.error("Error generating size chart image with Gemini:", error);
        throw new Error("Failed to generate size chart image. Please check your API key and try again.");
    }
};

export const generateImageWithImagen = async (
    prompt: string,
    aspectRatio: AspectRatio
): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: aspectRatio,
            },
        });

        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;

    } catch (error) {
        console.error("Error generating image with Imagen:", error);
        throw new Error("Failed to generate image with Imagen. Please try again.");
    }
};


export const describeImage = async (productImageFile: File): Promise<string> => {
    try {
        const productImageBase64 = await fileToBase64(productImageFile);
        const imagePart = {
            inlineData: {
                mimeType: productImageFile.type,
                data: productImageBase64,
            },
        };
        const textPart = {
            text: "Describe the clothing item(s) in this image in photorealistic detail for a text-to-image prompt. Be concise. Specify the type of garment (e.g., 'flannel shirt'), material (e.g., 'cotton'), color (e.g., 'maroon red'), pattern (e.g., 'plaid with thin yellow lines'), fit (e.g., 'oversized fit'), and any notable details (e.g., 'button-down collar', 'rolled-up sleeves'). Do not describe the person or background."
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [textPart, imagePart] },
        });

        return response.text;

    } catch(error) {
        console.error("Error describing image with Gemini:", error);
        throw new Error("Failed to analyze product image. Please try a different image.");
    }
}
