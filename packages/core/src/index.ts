// Tüm core fonksiyonaliteleri export et
export * from './types';
export * from './store';
export * from './utils';

// API'den sadece gerekli olanları export et
export { 
  getDashboardDefaults, 
  getWidgetDefaults, 
  exportDashboardConfig, 
  importDashboardConfig 
} from './api';

// Explicit exports for better IDE support
export { useDashboardStore } from './store';

// Versiyon bilgisi
export const CORE_VERSION = '1.0.0';
