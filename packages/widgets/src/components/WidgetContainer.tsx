import React, { useCallback } from 'react';
import { Rnd } from 'react-rnd';
import { X, Move, MoreHorizontal } from 'lucide-react';
// @ts-ignore - Tip tanımı olmayan modül için geçici çözüm
import { WidgetState, WidgetManifest, useDashboardStore } from '@widget-dashboard/core';
import { clsx } from 'clsx';

interface WidgetContainerProps {
  widget: WidgetState;
  manifest: WidgetManifest;
  children: React.ReactNode;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}

/**
 * Widget'ları saran ana container bileşeni
 * Sürükleme, boyutlandırma ve temel kontrolleri sağlar
 */
export const WidgetContainer: React.FC<WidgetContainerProps> = ({
  widget,
  manifest,
  children,
  isSelected = false,
  onSelect,
}) => {
  const {
    updateWidgetPosition,
    updateWidgetSize,
    removeWidget,
    bringToFront,
    isEditMode,
  } = useDashboardStore();

  // Widget pozisyon güncellemesi - collision detection ile
  const handleDragStop = useCallback(
    (_e: any, data: { x: number; y: number }) => {
      const { widgets, snapToGrid, gridSize } = useDashboardStore.getState();
      
      // Snap to grid uygula
      const finalPosition = snapToGrid
        ? {
            x: Math.round(data.x / gridSize) * gridSize,
            y: Math.round(data.y / gridSize) * gridSize,
          }
        : data;

      // Collision detection - diğer widget'larla çakışma kontrolü
      const hasCollision = widgets.some((otherWidget: WidgetState) => {
        if (otherWidget.id === widget.id) return false; // Kendisi ile çakışma yok
        
        const wx = otherWidget.position.x;
        const wy = otherWidget.position.y;
        const ww = otherWidget.size.width;
        const wh = otherWidget.size.height;
        
        const px = finalPosition.x;
        const py = finalPosition.y;
        const pw = widget.size.width;
        const ph = widget.size.height;
        
        // Çakışma kontrolü - iki dikdörtgenin çakışıp çakışmadığını kontrol et
        return !(px + pw <= wx || px >= wx + ww || py + ph <= wy || py >= wy + wh);
      });
      
      // Eğer çakışma varsa, en yakın boş pozisyonu bul
      if (hasCollision) {
        const findNearestEmptyPosition = (startX: number, startY: number) => {
          const gridSize = 20;
          const canvasWidth = 1200;
          const canvasHeight = 800;
          
          // Spiral arama - merkezden dışarı doğru
          for (let radius = 0; radius < Math.max(canvasWidth, canvasHeight); radius += gridSize) {
            for (let angle = 0; angle < 360; angle += 45) {
              const x = Math.round(startX + radius * Math.cos(angle * Math.PI / 180) / gridSize) * gridSize;
              const y = Math.round(startY + radius * Math.sin(angle * Math.PI / 180) / gridSize) * gridSize;
              
              // Canvas sınırları içinde mi kontrol et
              if (x < 0 || y < 0 || x + widget.size.width > canvasWidth || y + widget.size.height > canvasHeight) {
                continue;
              }
              
              // Bu pozisyonda çakışma var mı kontrol et
              const hasCollisionAtPosition = widgets.some((otherWidget: WidgetState) => {
                if (otherWidget.id === widget.id) return false;
                
                const wx = otherWidget.position.x;
                const wy = otherWidget.position.y;
                const ww = otherWidget.size.width;
                const wh = otherWidget.size.height;
                
                return !(x + widget.size.width <= wx || x >= wx + ww || y + widget.size.height <= wy || y >= wy + wh);
              });
              
              if (!hasCollisionAtPosition) {
                return { x, y };
              }
            }
          }
          
          // Boş yer bulunamadıysa orijinal pozisyonu döndür
          return finalPosition;
        };
        
        const nearestPosition = findNearestEmptyPosition(finalPosition.x, finalPosition.y);
        updateWidgetPosition(widget.id, nearestPosition);
      } else {
        updateWidgetPosition(widget.id, finalPosition);
      }
    },
    [widget.id, widget.size, updateWidgetPosition]
  );

  // Widget boyut güncellemesi
  const handleResizeStop = useCallback(
    (
      _e: any,
      _direction: any,
      ref: HTMLElement,
      _delta: any,
      position: { x: number; y: number }
    ) => {
      updateWidgetSize(widget.id, {
        width: ref.offsetWidth,
        height: ref.offsetHeight,
      });
      updateWidgetPosition(widget.id, position);
    },
    [widget.id, updateWidgetSize, updateWidgetPosition]
  );

  // Widget seçimi
  const handleSelect = useCallback(() => {
    if (onSelect) {
      onSelect(widget.id);
    }
    bringToFront(widget.id);
  }, [widget.id, onSelect, bringToFront]);

  // Widget silme
  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      removeWidget(widget.id);
    },
    [widget.id, removeWidget]
  );

  // Widget arka plan stilini hesapla
  const getWidgetBackgroundStyle = () => {
    if (!widget.background) return { backgroundColor: 'white' };
    
    switch (widget.background.type) {
      case 'solid':
        return { backgroundColor: widget.background.color || 'white' };
      case 'gradient':
        return { background: widget.background.gradient || 'white' };
      case 'image':
        return {
          backgroundImage: widget.background.imageUrl ? `url(${widget.background.imageUrl})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundColor: 'white', // Fallback color
        };
      default:
        return { backgroundColor: 'white' };
    }
  };

  const backgroundStyle = getWidgetBackgroundStyle();

  return (
    <Rnd
      // Pozisyon ve boyut
      position={widget.position}
      size={widget.size}
      
      // Sürükleme ayarları
      dragHandleClassName="widget-drag-handle"
      onDragStop={handleDragStop}
      disableDragging={!isEditMode}
      
      // Boyutlandırma ayarları
      onResizeStop={handleResizeStop}
      enableResizing={isEditMode && manifest.resizable}
      minWidth={manifest.minSize.width}
      minHeight={manifest.minSize.height}
      maxWidth={manifest.maxSize?.width}
      maxHeight={manifest.maxSize?.height}
      
      // Z-index ve arka plan (arka plana en dış sarmalayıcıda da uygula)
      style={{
        zIndex: widget.zIndex,
        ...backgroundStyle,
        borderRadius: 12,
        overflow: 'hidden',
      }}
      
      // Seçim
      onClick={handleSelect}
    >
      <div
        className={clsx(
          'h-full w-full rounded-lg shadow-md transition-all duration-200',
          'border-2',
          {
            'border-blue-500 shadow-lg': isSelected && isEditMode,
            'border-gray-200 hover:border-gray-300': !isSelected,
            'cursor-move': isEditMode,
            'cursor-default': !isEditMode,
          }
        )}
        style={{
          // İç kapsayıcıyı transparan tut, arka planı dış Rnd taşıyor
          background: 'transparent',
        }}
      >
        {/* Widget başlık çubuğu - sadece edit modunda görünür */}
        {isEditMode && (
          <div className="widget-drag-handle flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-200 rounded-t-lg">
            <div className="flex items-center gap-2">
              <Move className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                {manifest.name}
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={(e) => e.stopPropagation()}
                className="p-1 hover:bg-gray-200 rounded transition-colors"
                title="Widget Ayarları"
              >
                <MoreHorizontal className="w-4 h-4 text-gray-500" />
              </button>
              
              <button
                onClick={handleDelete}
                className="p-1 hover:bg-red-100 rounded transition-colors"
                title="Widget'ı Sil"
              >
                <X className="w-4 h-4 text-red-500" />
              </button>
            </div>
          </div>
        )}
        
        {/* Widget içeriği */}
        <div
          className={clsx(
            'p-4',
            {
              'h-full': !isEditMode,
              'h-[calc(100%-3rem)]': isEditMode, // Başlık çubuğu yüksekliğini çıkar
            }
          )}
        >
          {children}
        </div>
      </div>
    </Rnd>
  );
};