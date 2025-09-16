import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DashboardState, WidgetState, DashboardConfig, UserWidgetDefault, WidgetBackground } from './types';

// Dashboard store - widget'ların durumunu yönetir
interface DashboardStore extends DashboardState {
  // Widget yönetimi
  addWidget: (widget: Omit<WidgetState, 'id' | 'zIndex'>) => void;
  addWidgetWithDefaults: (widgetType: string) => void; // Yeni: varsayılanlarla ekle
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<WidgetState>) => void;
  selectWidget: (id: string | null) => void;
  
  // Widget pozisyon ve boyut güncellemeleri
  updateWidgetPosition: (id: string, position: { x: number; y: number }) => void;
  updateWidgetSize: (id: string, size: { width: number; height: number }) => void;
  updateWidgetConfig: (id: string, config: Record<string, any>) => void;
  updateWidgetBackground: (id: string, background: WidgetBackground) => void;
  
  // Kullanıcı varsayılanları yönetimi
  saveUserDefault: (widgetType: string, widgetId: string) => void; // Widget'tan varsayılan kaydet
  resetUserDefault: (widgetType: string) => void; // Fabrikaya sıfırla
  getUserDefault: (widgetType: string) => UserWidgetDefault | undefined;
  hasUserDefault: (widgetType: string) => boolean;
  
  // Dashboard ayarları
  toggleEditMode: () => void;
  setGridSize: (size: number) => void;
  toggleSnapToGrid: () => void;
  
  // Z-index yönetimi
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  
  // Export/Import
  exportConfig: () => DashboardConfig;
  importConfig: (config: DashboardConfig) => void;
  
  // Temizleme
  clearDashboard: () => void;
}

// Yardımcı fonksiyon - yeni widget için benzersiz ID oluştur
const generateWidgetId = (): string => {
  return `widget_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Yardımcı fonksiyon - en yüksek z-index değerini bul
const getMaxZIndex = (widgets: WidgetState[]): number => {
  return widgets.reduce((max, widget) => Math.max(max, widget.zIndex), 0);
};

// Widget konfigürasyonu çözümleme - öncelik sırası uygular
const resolveWidgetConfig = (
  _widgetType: string,
  manifestDefault: Record<string, any>,
  userDefault?: UserWidgetDefault,
  cdnDefault?: Record<string, any>,
  consumerOverride?: Record<string, any>
): Record<string, any> => {
  // Öncelik sırası: consumerOverride > userDefault > cdnDefault > manifestDefault
  return {
    ...manifestDefault,
    ...(cdnDefault || {}),
    ...(userDefault?.props || {}),
    ...(consumerOverride || {}),
  };
};

// Boş pozisyon bulma yardımcısı
const findEmptyPosition = (widgets: WidgetState[], size: { width: number; height: number }) => {
  const gridSize = 20;
  const canvasWidth = 1200; // Varsayılan canvas genişliği
  
  for (let y = 0; y < 800; y += gridSize) {
    for (let x = 0; x < canvasWidth - size.width; x += gridSize) {
      const hasCollision = widgets.some(widget => {
        const wx = widget.position.x;
        const wy = widget.position.y;
        const ww = widget.size.width;
        const wh = widget.size.height;
        
        return !(x + size.width <= wx || x >= wx + ww || y + size.height <= wy || y >= wy + wh);
      });
      
      if (!hasCollision) {
        return { x, y };
      }
    }
  }
  
  // Boş yer bulunamadıysa rastgele pozisyon
  return { 
    x: Math.floor(Math.random() * (canvasWidth - size.width)), 
    y: Math.floor(Math.random() * 400) 
  };
};

export const useDashboardStore = create<DashboardStore>()(
  persist(
    (set, get) => ({
      // Initial state
      widgets: [],
      selectedWidgetId: null,
      isEditMode: false,
      gridSize: 20,
      snapToGrid: true,
      userDefaults: {}, // Kullanıcının widget varsayılanları

      // Widget yönetimi
      addWidget: (widget) => {
        const id = generateWidgetId();
        const maxZ = getMaxZIndex(get().widgets);
        
        set((state) => ({
          widgets: [
            ...state.widgets,
            {
              ...widget,
              id,
              zIndex: maxZ + 1,
              // Varsayılan arka plan: solid beyaz
              background: widget.background || { type: 'solid', color: '#ffffff' },
            },
          ],
        }));
      },

      // Yeni: Varsayılanlarla widget ekle (panelden ekleme için)
      addWidgetWithDefaults: (widgetType: string) => {
        const { userDefaults, widgets } = get();
        
        // Widget manifest'ini al (gerçek uygulamada import edilecek)
        // Şimdilik varsayılan değerler kullanıyoruz
        const manifestDefault = {
          defaultSize: { width: 280, height: 160 },
          config: {}
        };
        
        const userDefault = userDefaults[widgetType];
        const cdnDefault = {}; // TODO: CDN'den çek
        
        // Konfigürasyonu çözümle
        const resolvedConfig = resolveWidgetConfig(
          widgetType,
          manifestDefault.config,
          userDefault,
          cdnDefault
        );
        
        // Boyut ve pozisyon belirle
        const size = userDefault?.size || manifestDefault.defaultSize;
        const position = userDefault?.position || findEmptyPosition(widgets, size);
        
        // Widget'ı ekle
        const id = generateWidgetId();
        const maxZ = getMaxZIndex(widgets);
        
        set((state) => ({
          widgets: [
            ...state.widgets,
            {
              id,
              type: widgetType,
              position,
              size,
              config: resolvedConfig,
              isVisible: true,
              zIndex: maxZ + 1,
              // Varsayılan arka plan: solid beyaz
              background: { type: 'solid', color: '#ffffff' },
            },
          ],
          selectedWidgetId: id, // Yeni eklenen widget'ı seç
        }));
      },

      removeWidget: (id) => {
        set((state) => ({
          widgets: state.widgets.filter((w) => w.id !== id),
          selectedWidgetId: state.selectedWidgetId === id ? null : state.selectedWidgetId,
        }));
      },

      updateWidget: (id, updates) => {
        set((state) => ({
          widgets: state.widgets.map((w) =>
            w.id === id ? { ...w, ...updates } : w
          ),
        }));
      },

      selectWidget: (id) => {
        set({ selectedWidgetId: id });
      },

      // Pozisyon ve boyut güncellemeleri
      updateWidgetPosition: (id, position) => {
        const { snapToGrid, gridSize } = get();
        const finalPosition = snapToGrid
          ? {
              x: Math.round(position.x / gridSize) * gridSize,
              y: Math.round(position.y / gridSize) * gridSize,
            }
          : position;

        get().updateWidget(id, { position: finalPosition });
      },

      updateWidgetSize: (id, size) => {
        const { snapToGrid, gridSize } = get();
        const finalSize = snapToGrid
          ? {
              width: Math.round(size.width / gridSize) * gridSize,
              height: Math.round(size.height / gridSize) * gridSize,
            }
          : size;

        get().updateWidget(id, { size: finalSize });
      },

      updateWidgetConfig: (id, config) => {
        get().updateWidget(id, { config });
      },

      updateWidgetBackground: (id, background) => {
        get().updateWidget(id, { background });
      },

      // Kullanıcı varsayılanları yönetimi
      saveUserDefault: (widgetType: string, widgetId: string) => {
        const { widgets } = get();
        const widget = widgets.find(w => w.id === widgetId);
        
        if (!widget) return;
        
        const userDefault: UserWidgetDefault = {
          version: '1.0.0', // TODO: Widget manifest'inden al
          size: widget.size,
          position: widget.position,
          props: widget.config,
          updatedAt: new Date().toISOString(),
        };
        
        set((state) => ({
          userDefaults: {
            ...state.userDefaults,
            [widgetType]: userDefault,
          },
        }));
      },

      resetUserDefault: (widgetType: string) => {
        set((state) => {
          const { [widgetType]: removed, ...rest } = state.userDefaults;
          return { userDefaults: rest };
        });
      },

      getUserDefault: (widgetType: string) => {
        return get().userDefaults[widgetType];
      },

      hasUserDefault: (widgetType: string) => {
        return widgetType in get().userDefaults;
      },

      // Dashboard ayarları
      toggleEditMode: () => {
        set((state) => ({
          isEditMode: !state.isEditMode,
          selectedWidgetId: !state.isEditMode ? state.selectedWidgetId : null,
        }));
      },

      setGridSize: (size) => {
        set({ gridSize: size });
      },

      toggleSnapToGrid: () => {
        set((state) => ({ snapToGrid: !state.snapToGrid }));
      },

      // Z-index yönetimi
      bringToFront: (id) => {
        const maxZ = getMaxZIndex(get().widgets);
        get().updateWidget(id, { zIndex: maxZ + 1 });
      },

      sendToBack: (id) => {
        const widgets = get().widgets;
        const minZ = widgets.reduce((min, widget) => Math.min(min, widget.zIndex), Infinity);
        
        // Diğer widget'ların z-index'ini artır
        widgets.forEach((widget) => {
          if (widget.id !== id) {
            get().updateWidget(widget.id, { zIndex: widget.zIndex + 1 });
          }
        });
        
        // Seçili widget'ı en arkaya gönder
        get().updateWidget(id, { zIndex: minZ - 1 });
      },

      // Export/Import
      exportConfig: () => {
        const state = get();
        return {
          version: '1.0.0',
          schemaVersion: '2.0.0',
          widgets: state.widgets,
          userDefaults: state.userDefaults, // Kullanıcı varsayılanları dahil
          settings: {
            gridSize: state.gridSize,
            snapToGrid: state.snapToGrid,
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      },

      importConfig: (config) => {
        // Widget'ları import ederken mevcut konfigürasyonları koru
        const importedWidgets = config.widgets.map(widget => ({
          ...widget,
          // Eğer config yoksa boş obje olarak ayarla
          config: widget.config || {},
        }));
        
        // UserDefaults'ları birleştir - import baskın
        const mergedUserDefaults = {
          ...get().userDefaults, // Mevcut
          ...(config.userDefaults || {}), // Import edilen (baskın)
        };
        
        set({
          widgets: importedWidgets,
          userDefaults: mergedUserDefaults,
          gridSize: config.settings.gridSize,
          snapToGrid: config.settings.snapToGrid,
          selectedWidgetId: null,
        });
      },


      // Temizleme
      clearDashboard: () => {
        set({
          widgets: [],
          selectedWidgetId: null,
        });
      },
    }),
    {
      name: 'dashboard-storage', // localStorage key
      storage: createJSONStorage(() => localStorage),
      // Widget durumlarını, ayarları ve konfigürasyonları persist et
      partialize: (state) => ({
        widgets: state.widgets, // Widget'ların pozisyon, boyut ve config'leri dahil
        gridSize: state.gridSize,
        snapToGrid: state.snapToGrid,
        userDefaults: state.userDefaults, // Kullanıcı varsayılanları
        // selectedWidgetId ve isEditMode persist edilmez (geçici durumlar)
      }),
    }
  )
);
