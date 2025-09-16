// API utilities for sharing dashboard configurations
import { WidgetState, DashboardConfig } from './types';

/**
 * Dashboard'dan CDN'ye widget ayarlarını paylaşmak için yardımcı fonksiyonlar
 */

// Dashboard'daki widget'ların varsayılan ayarlarını al
export const getDashboardDefaults = (): Record<string, any> => {
  try {
    const stored = localStorage.getItem('dashboard-storage');
    if (!stored) return {};
    
    const data = JSON.parse(stored);
    const state = data.state || data; // Zustand persist format'ına göre
    
    if (!state.widgets || !Array.isArray(state.widgets)) return {};
    
    // Her widget tipinin son kullanılan ayarlarını topla
    const defaults: Record<string, any> = {};
    
    state.widgets.forEach((widget: WidgetState) => {
      if (!defaults[widget.type]) {
        defaults[widget.type] = {
          config: widget.config || {},
          size: widget.size,
          // Position CDN için gerekli değil, sadece config ve boyut
        };
      } else {
        // En son güncellenen widget'ın ayarlarını kullan
        // (Daha gelişmiş bir algoritma ile en çok kullanılan ayarları da bulabilirsiniz)
        defaults[widget.type] = {
          config: widget.config || {},
          size: widget.size,
        };
      }
    });
    
    return defaults;
  } catch (error) {
    console.warn('Dashboard defaults alınamadı:', error);
    return {};
  }
};

// Widget için Dashboard'dan gelen varsayılan ayarları al
export const getWidgetDefaults = (widgetType: string) => {
  const allDefaults = getDashboardDefaults();
  return allDefaults[widgetType] || {};
};

// Dashboard konfigürasyonunu JSON olarak export et
export const exportDashboardConfig = (): string => {
  try {
    const stored = localStorage.getItem('dashboard-storage');
    if (!stored) return '{}';
    
    const data = JSON.parse(stored);
    const state = data.state || data;
    
    const config: DashboardConfig = {
      version: '1.0.0',
      schemaVersion: '2.0.0',
      widgets: state.widgets || [],
      userDefaults: state.userDefaults || {},
      settings: {
        gridSize: state.gridSize || 20,
        snapToGrid: state.snapToGrid !== false,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    return JSON.stringify(config, null, 2);
  } catch (error) {
    console.error('Export hatası:', error);
    return '{}';
  }
};

// Dashboard konfigürasyonunu localStorage'a import et
export const importDashboardConfig = (configJson: string): boolean => {
  try {
    const config = JSON.parse(configJson);
    
    if (!config.widgets || !Array.isArray(config.widgets)) {
      throw new Error('Geçersiz konfigürasyon formatı');
    }
    
    // Mevcut dashboard storage'ı güncelle
    const currentStored = localStorage.getItem('dashboard-storage');
    let currentData = {};
    
    if (currentStored) {
      currentData = JSON.parse(currentStored);
    }
    
    // Yeni konfigürasyonu mevcut format'a göre kaydet
    const newData = {
      ...currentData,
      state: {
        widgets: config.widgets,
        gridSize: config.settings.gridSize,
        snapToGrid: config.settings.snapToGrid,
        selectedWidgetId: null,
        isEditMode: false,
      }
    };
    
    localStorage.setItem('dashboard-storage', JSON.stringify(newData));
    
    // Sayfayı yenile ki store güncellensin
    window.location.reload();
    
    return true;
  } catch (error) {
    console.error('Import hatası:', error);
    return false;
  }
};
