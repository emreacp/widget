// Widget'ların temel tipleri
export interface WidgetPosition {
  x: number;
  y: number;
}

export interface WidgetSize {
  width: number;
  height: number;
}

// Widget arka plan tipleri
export interface WidgetBackground {
  type: 'solid' | 'gradient' | 'image' | 'transparent';
  color?: string;
  gradient?: string;
  imageUrl?: string;
  opacity?: number; // 0-1 arası
}
// Widget'ın ekrandaki durumu
export interface WidgetState {
  id: string;
  type: string;
  position: WidgetPosition;
  size: WidgetSize;
  config: Record<string, any>;
  background?: WidgetBackground; // Yeni: widget arka planı
  isVisible: boolean;
  zIndex: number;
}

// Widget manifest yapısı - her widget'ın sahip olması gereken metadata
export interface WidgetManifest {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  icon: string;
  defaultSize: WidgetSize;
  minSize: WidgetSize;
  maxSize?: WidgetSize;
  resizable: boolean;
  configSchema?: Record<string, any>; // JSON Schema formatında
}

// Widget component'ının props'ları
export interface WidgetProps {
  id: string;
  config: Record<string, any>;
  onConfigChange: (config: Record<string, any>) => void;
  isEditMode?: boolean;
}

// Kullanıcının widget-türü bazında kaydettiği varsayılan ayarlar
export interface UserWidgetDefault {
  version?: string;
  size?: WidgetSize;
  position?: WidgetPosition;
  theme?: Record<string, any>;
  props?: Record<string, any>;
  updatedAt: string;
}

export type UserDefaults = Record<string, UserWidgetDefault>; // widgetType -> defaults

// Dashboard'un genel durumu
export interface DashboardState {
  widgets: WidgetState[];
  selectedWidgetId: string | null;
  isEditMode: boolean;
  gridSize: number;
  snapToGrid: boolean;
  userDefaults: UserDefaults; // Yeni: kullanıcının widget varsayılanları
}

// Export/Import için kullanılacak format
export interface DashboardConfig {
  version: string;
  schemaVersion: string;
  widgets: WidgetState[];
  userDefaults: UserDefaults; // Yeni: kullanıcı varsayılanları dahil
  settings: {
    gridSize: number;
    snapToGrid: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

// Widget'ı çözümlerken kullanılan öncelik sistemi
export interface WidgetConfigResolution {
  manifestDefault: Record<string, any>;
  userDefault?: UserWidgetDefault;
  consumerOverride?: Record<string, any>;
  resolved: Record<string, any>;
}
