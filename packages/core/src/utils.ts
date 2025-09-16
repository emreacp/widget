import { DashboardConfig, WidgetState } from './types';

// Widget konfigürasyonu için yardımcı fonksiyonlar

/**
 * Dashboard konfigürasyonunu JSON string'e çevirir
 */
export const exportDashboardConfig = (config: DashboardConfig): string => {
  return JSON.stringify(config, null, 2);
};

/**
 * JSON string'i dashboard konfigürasyonuna çevirir
 */
export const importDashboardConfig = (jsonString: string): DashboardConfig => {
  try {
    const config = JSON.parse(jsonString);
    
    // Temel validasyon
    if (!config.version || !Array.isArray(config.widgets)) {
      throw new Error('Geçersiz konfigürasyon formatı');
    }
    
    return config;
  } catch (error) {
    throw new Error(`Konfigürasyon parse edilemedi: ${error}`);
  }
};

/**
 * Widget'ların çakışıp çakışmadığını kontrol eder
 */
export const checkWidgetCollision = (
  widget1: WidgetState,
  widget2: WidgetState
): boolean => {
  const w1 = {
    left: widget1.position.x,
    right: widget1.position.x + widget1.size.width,
    top: widget1.position.y,
    bottom: widget1.position.y + widget1.size.height,
  };
  
  const w2 = {
    left: widget2.position.x,
    right: widget2.position.x + widget2.size.width,
    top: widget2.position.y,
    bottom: widget2.position.y + widget2.size.height,
  };
  
  return !(
    w1.right <= w2.left ||
    w1.left >= w2.right ||
    w1.bottom <= w2.top ||
    w1.top >= w2.bottom
  );
};

/**
 * Widget'ı belirtilen container içinde tutmak için pozisyonu düzeltir
 */
export const constrainWidgetPosition = (
  widget: WidgetState,
  containerWidth: number,
  containerHeight: number
): { x: number; y: number } => {
  const maxX = Math.max(0, containerWidth - widget.size.width);
  const maxY = Math.max(0, containerHeight - widget.size.height);
  
  return {
    x: Math.max(0, Math.min(widget.position.x, maxX)),
    y: Math.max(0, Math.min(widget.position.y, maxY)),
  };
};

/**
 * Grid'e hizalanmış pozisyon hesaplar
 */
export const snapToGrid = (
  position: { x: number; y: number },
  gridSize: number
): { x: number; y: number } => {
  return {
    x: Math.round(position.x / gridSize) * gridSize,
    y: Math.round(position.y / gridSize) * gridSize,
  };
};

/**
 * Grid'e hizalanmış boyut hesaplar
 */
export const snapSizeToGrid = (
  size: { width: number; height: number },
  gridSize: number
): { width: number; height: number } => {
  return {
    width: Math.max(gridSize, Math.round(size.width / gridSize) * gridSize),
    height: Math.max(gridSize, Math.round(size.height / gridSize) * gridSize),
  };
};

/**
 * Widget'ı boş bir alana otomatik yerleştirir
 */
export const findEmptyPosition = (
  widgets: WidgetState[],
  newWidget: { size: { width: number; height: number } },
  containerWidth: number,
  containerHeight: number,
  gridSize: number = 20
): { x: number; y: number } => {
  const step = gridSize;
  
  // Grid üzerinde her pozisyonu dene
  for (let y = 0; y <= containerHeight - newWidget.size.height; y += step) {
    for (let x = 0; x <= containerWidth - newWidget.size.width; x += step) {
      const testWidget: WidgetState = {
        id: 'temp',
        type: 'temp',
        position: { x, y },
        size: newWidget.size,
        config: {},
        isVisible: true,
        zIndex: 0,
      };
      
      // Başka widget'larla çakışma kontrolü
      const hasCollision = widgets.some(widget => 
        widget.isVisible && checkWidgetCollision(testWidget, widget)
      );
      
      if (!hasCollision) {
        return { x, y };
      }
    }
  }
  
  // Boş alan bulunamazsa, en sağ üst köşeye yerleştir
  return { x: 0, y: 0 };
};

/**
 * Dosya indirme yardımcı fonksiyonu
 */
export const downloadFile = (content: string, filename: string, contentType: string = 'application/json') => {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Dosya okuma yardımcı fonksiyonu
 */
export const readFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result as string);
      } else {
        reject(new Error('Dosya okunamadı'));
      }
    };
    reader.onerror = () => reject(new Error('Dosya okuma hatası'));
    reader.readAsText(file);
  });
};
