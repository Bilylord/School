import { useEffect } from 'react';
import { localStorageService } from '@/services/localStorage.service';

export const useTheme = () => {
  useEffect(() => {
    const applyTheme = () => {
      const config = localStorageService.getAppearanceConfig();
      
      console.log('🎨 Application du thème:', config);
      
      // Appliquer les couleurs CSS
      const root = document.documentElement;
      
      // Convertir les couleurs hex en RGB pour les variantes
      const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        } : { r: 29, g: 161, b: 242 };
      };

      const primaryRgb = hexToRgb(config.primary_color);
      const secondaryRgb = hexToRgb(config.secondary_color);
      const accentRgb = hexToRgb(config.accent_color);

      // Appliquer les variables CSS
      root.style.setProperty('--color-primary', config.primary_color);
      root.style.setProperty('--color-primary-rgb', `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`);
      
      root.style.setProperty('--color-secondary', config.secondary_color);
      root.style.setProperty('--color-secondary-rgb', `${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}`);
      
      root.style.setProperty('--color-accent', config.accent_color);
      root.style.setProperty('--color-accent-rgb', `${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}`);
      
      console.log('✅ Variables CSS appliquées:', {
        primary: config.primary_color,
        secondary: config.secondary_color,
        accent: config.accent_color
      });

      // Appliquer le mode thème
      if (config.theme_mode === 'dark') {
        root.classList.add('dark');
      } else if (config.theme_mode === 'light') {
        root.classList.remove('dark');
      } else {
        // Mode auto - basé sur les préférences système
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };

    // Appliquer le thème au chargement
    applyTheme();

    // Écouter les changements dans localStorage (pour les changements dans d'autres onglets)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'oisillons_settings_appearance') {
        applyTheme();
      }
    };

    // Écouter l'événement personnalisé de changement de thème
    const handleThemeChange = () => {
      applyTheme();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('theme-changed', handleThemeChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('theme-changed', handleThemeChange);
    };
  }, []);
};
