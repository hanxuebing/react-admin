import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark';
export type AccentColor = 'blue' | 'violet' | 'emerald' | 'rose' | 'amber';

export const ACCENT_COLORS: { value: AccentColor; label: string; swatch: string }[] = [
  { value: 'blue', label: '经典蓝', swatch: '#2563eb' },
  { value: 'violet', label: '极光紫', swatch: '#7c3aed' },
  { value: 'emerald', label: '翡翠绿', swatch: '#059669' },
  { value: 'rose', label: '玫瑰红', swatch: '#e11d48' },
  { value: 'amber', label: '琥珀橙', swatch: '#d97706' },
];

interface ThemeState {
  mode: ThemeMode;
  accent: AccentColor;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setAccent: (accent: AccentColor) => void;
}

export function applyThemeToDom(mode: ThemeMode, accent: AccentColor) {
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
  root.setAttribute('data-accent', accent);
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'light',
      accent: 'blue',
      setMode: (mode) => {
        applyThemeToDom(mode, get().accent);
        set({ mode });
      },
      toggleMode: () => {
        const next: ThemeMode = get().mode === 'dark' ? 'light' : 'dark';
        applyThemeToDom(next, get().accent);
        set({ mode: next });
      },
      setAccent: (accent) => {
        applyThemeToDom(get().mode, accent);
        set({ accent });
      },
    }),
    {
      name: 'admin-theme-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemeToDom(state.mode, state.accent);
        }
      },
    },
  ),
);
