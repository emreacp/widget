import React, { useCallback, useRef } from 'react';
import { useDashboardStore } from '@widget-dashboard/core';
import { 
  WidgetContainer, 
  getWidgetComponent, 
  getWidgetManifest 
} from '@widget-dashboard/widgets';
import { clsx } from 'clsx';

/**
 * Canvas bileşeni - Widget'ların görüntülendiği ana alan
 */
export const Canvas: React.FC = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const {
    widgets,
    selectedWidgetId,
    selectWidget,
    updateWidgetConfig,
    isEditMode,
    gridSize,
    snapToGrid,
  } = useDashboardStore();

  // Widget konfigürasyon güncellemesi
  const handleWidgetConfigChange = useCallback(
    (widgetId: string, config: Record<string, any>) => {
      updateWidgetConfig(widgetId, config);
    },
    [updateWidgetConfig]
  );

  // Canvas'a tıklama - widget seçimini kaldır
  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        selectWidget(null);
      }
    },
    [selectWidget]
  );

  // Grid çizgilerini oluştur
  const gridStyle = snapToGrid && isEditMode ? {
    backgroundImage: `
      linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)
    `,
    backgroundSize: `${gridSize}px ${gridSize}px`,
  } : {};

  // Görünür widget'ları filtrele
  const visibleWidgets = widgets.filter(widget => widget.isVisible);

  return (
    <div
      ref={canvasRef}
      className={clsx(
        'relative w-full h-full overflow-hidden',
        {
          'cursor-crosshair': isEditMode,
        }
      )}
      style={gridStyle}
      onClick={handleCanvasClick}
    >
      {/* Widget'ları render et */}
      {visibleWidgets.map((widget) => {
        const WidgetComponent = getWidgetComponent(widget.type);
        const manifest = getWidgetManifest(widget.type);

        if (!WidgetComponent || !manifest) {
          console.warn(`Widget tipi bulunamadı: ${widget.type}`);
          return null;
        }

        return (
          <WidgetContainer
            key={widget.id}
            widget={widget}
            manifest={manifest}
            isSelected={selectedWidgetId === widget.id}
            onSelect={selectWidget}
          >
            <WidgetComponent
              id={widget.id}
              config={widget.config}
              onConfigChange={(config: Record<string, any>) => handleWidgetConfigChange(widget.id, config)}
              isEditMode={isEditMode}
            />
          </WidgetContainer>
        );
      })}

      {/* Canvas boş durumu */}
      {visibleWidgets.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <div className="text-lg font-medium mb-2">
              {isEditMode ? 'Widget eklemek için araç çubuğunu kullanın' : 'Henüz widget eklenmemiş'}
            </div>
            <div className="text-sm">
              {!isEditMode && 'Düzenleme modunu açarak widget ekleyebilirsiniz'}
            </div>
          </div>
        </div>
      )}

      {/* Grid bilgisi - sadece edit modunda ve snap aktifken */}
      {isEditMode && snapToGrid && (
        <div className="absolute bottom-4 right-4 bg-black/50 text-white px-2 py-1 rounded text-xs">
          Grid: {gridSize}px
        </div>
      )}
    </div>
  );
};
