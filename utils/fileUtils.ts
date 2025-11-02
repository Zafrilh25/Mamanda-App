
import { type GeneratedImage } from './types';

declare const JSZip: any;
declare const saveAs: any;

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove 'data:mime/type;base64,' prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const downloadImage = (src: string, filename: string) => {
    const link = document.createElement('a');
    link.href = src;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};


export const downloadImagesAsZip = async (images: GeneratedImage[], articleName: string): Promise<void> => {
    const zip = new JSZip();
    const folderName = articleName.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'mamanda_catalog';

    const imagePromises = images.map(async (image, index) => {
        const response = await fetch(image.src);
        const blob = await response.blob();
        const filename = `${folderName}/${image.type}_${index + 1}.png`;
        zip.file(filename, blob);
    });

    await Promise.all(imagePromises);

    zip.generateAsync({ type: 'blob' }).then(function (content: any) {
        saveAs(content, `${folderName}.zip`);
    });
};
