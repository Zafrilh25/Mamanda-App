
import { type AgeCategory, type Gender, type Size, type AspectRatio } from './types';

export const GENDERS: Gender[] = ['Male', 'Female'];
export const AGE_CATEGORIES: AgeCategory[] = [
    'Balita (Toddler)',
    'Anak-Anak (Young Child)',
    'Pra-Remaja (Tween)',
    'Remaja (Teen)',
    'Dewasa Muda (Young Adult)',
    'Dewasa (Adult)',
    'Dewasa Paruh Baya (Middle-Aged Adult)'
];
export const SIZES: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
export const ASPECT_RATIOS: AspectRatio[] = ["3:4", "1:1", "4:3", "9:16", "16:9"];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png'];
export const GENERATION_LIMIT = 5;
