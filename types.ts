
export type Gender = 'Male' | 'Female';
export type AgeCategory = 'Balita (Toddler)' | 'Anak-Anak (Young Child)' | 'Pra-Remaja (Tween)' | 'Remaja (Teen)' | 'Dewasa Muda (Young Adult)' | 'Dewasa (Adult)' | 'Dewasa Paruh Baya (Middle-Aged Adult)';
export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";

export interface SizeDetail {
  ld: string;
  p: string;
  harga: string;
}

export type SizeChartData = Partial<Record<Size, SizeDetail>>;

export interface FormData {
  productImage: File | null;
  articleName: string;
  gender: Gender;
  ageCategory: AgeCategory;
  useHijab: boolean;
  sizeChart: SizeChartData;
  selectedSizes: Size[];
  useWatermark: boolean;
  watermarkImage: File | null;
  aspectRatio: AspectRatio;
}

export interface GeneratedImage {
  id: string;
  src: string;
  prompt: string;
  type: 'portrait' | 'flatlay' | 'sizechart';
}

export interface Toast {
    id: number;
    message: string;
    type: 'success' | 'error';
}
