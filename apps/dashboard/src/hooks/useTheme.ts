import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';
export type BackgroundType = 'solid' | 'gradient' | 'image' | 'pattern';

interface ThemeState {
  theme: Theme;
  backgroundType: BackgroundType;
  backgroundColor: string;
  backgroundGradient: string;
  backgroundImage: string;
  backgroundPattern: string;
  
  // Actions
  setTheme: (theme: Theme) => void;
  setBackgroundType: (type: BackgroundType) => void;
  setBackgroundColor: (color: string) => void;
  setBackgroundGradient: (gradient: string) => void;
  setBackgroundImage: (image: string) => void;
  setBackgroundPattern: (pattern: string) => void;
}

export const useTheme = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      backgroundType: 'solid',
      backgroundColor: '#f3f4f6',
      backgroundGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      backgroundImage: '',
      backgroundPattern: 'dots',
      
      setTheme: (theme) => set({ theme }),
      setBackgroundType: (backgroundType) => set({ backgroundType }),
      setBackgroundColor: (backgroundColor) => set({ backgroundColor }),
      setBackgroundGradient: (backgroundGradient) => set({ backgroundGradient }),
      setBackgroundImage: (backgroundImage) => set({ backgroundImage }),
      setBackgroundPattern: (backgroundPattern) => set({ backgroundPattern }),
    }),
    {
      name: 'dashboard-theme',
      // Tüm state'i persist et
      partialize: (state) => state,
    }
  )
);
