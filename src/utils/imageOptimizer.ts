/**
 * Client-Side Image Optimizer for Lodge & Chalet Photography
 * Converts uploaded local images (PNG, JPEG, WebP, etc.) into an optimized,
 * high-resolution web format that stores seamlessly in Firestore.
 */

export interface OptimizedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export async function optimizeImageFile(
  file: File,
  maxWidth = 1200,
  maxHeight = 900,
  quality = 0.82
): Promise<OptimizedImageResult> {
  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selected file must be an image (PNG, JPG, WebP, etc.).'));
      return;
    }

    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;

        // Calculate scaled dimensions while preserving aspect ratio
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Failed to obtain 2D canvas rendering context.'));
          return;
        }

        // High quality rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to web-optimized JPEG
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const approximateSize = Math.round((dataUrl.length * 3) / 4);

        resolve({
          dataUrl,
          width,
          height,
          sizeBytes: approximateSize,
        });
      };

      img.onerror = () => {
        reject(new Error('Failed to load image file for optimization.'));
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error('Failed to read image file.'));
    };

    reader.readAsDataURL(file);
  });
}

// Curated High-Resolution African Safari & Lodge Presets for Quick Selection
export interface PresetLodgeImage {
  id: string;
  title: string;
  category: 'chalet' | 'terrace' | 'bath' | 'pool' | 'wilderness' | 'lodge';
  url: string;
}

export const CURATED_LODGE_IMAGES: PresetLodgeImage[] = [
  {
    id: 'preset-1',
    title: 'Kingfisher Secluded Bush Patio',
    category: 'chalet',
    url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'preset-2',
    title: 'Wild Fig Luxury Canopy Suite',
    category: 'chalet',
    url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'preset-3',
    title: 'Hornbill Twin Veranda & Pathway',
    category: 'chalet',
    url: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'preset-4',
    title: 'Acacia Wilderness Hearth Chalet',
    category: 'chalet',
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'preset-5',
    title: 'Sunbird Elevated Valley Balcony',
    category: 'chalet',
    url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'preset-6',
    title: 'Fish Eagle Heated Plunge Pool Deck',
    category: 'pool',
    url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'preset-7',
    title: 'Open-Air Stone Soaking Bath & Forest Views',
    category: 'bath',
    url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'preset-8',
    title: 'Nightingale Lodge Horizon Riverbed Pool',
    category: 'lodge',
    url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'preset-9',
    title: 'Evening Safari Boma Firepit Under Stars',
    category: 'wilderness',
    url: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'preset-10',
    title: 'Master Safari Teak Bedroom & Daybed',
    category: 'chalet',
    url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
  },
];
