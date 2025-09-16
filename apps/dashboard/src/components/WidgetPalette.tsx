import React, { useCallback } from 'react';
import { Plus, FileText, Clock, CheckSquare, Calendar, Cloud, Calculator, Star } from 'lucide-react';
import { useDashboardStore } from '@widget-dashboard/core';
import { getAllWidgetManifests } from '@widget-dashboard/widgets';
import { clsx } from 'clsx';

// Icon mapping
const iconMap = {
  FileText,
  Clock,
  CheckSquare,
  Calendar,
  Cloud,
  Calculator,
};

/**
 * Widget Palette - Kullanılabilir widget'ları gösteren panel
 */
export const WidgetPalette: React.FC = () => {
  const { addWidgetWithDefaults, hasUserDefault, isEditMode } = useDashboardStore();
  const availableWidgets = getAllWidgetManifests();

  // Widget ekleme - yeni varsayılanlarla
  const handleAddWidget = useCallback(
    (widgetType: string) => {
      addWidgetWithDefaults(widgetType);
    },
    [addWidgetWithDefaults]
  );

  if (!isEditMode) {
    return null;
  }

  return (
    <div className="bg-white border-r border-gray-200 w-64 p-4 overflow-y-auto">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Widget'lar</h2>
        <p className="text-sm text-gray-600">
          Eklemek istediğiniz widget'a tıklayın
        </p>
      </div>

      <div className="space-y-2">
        {availableWidgets.map((manifest) => {
          const IconComponent = iconMap[manifest.icon as keyof typeof iconMap] || Plus;
          const hasCustomDefault = hasUserDefault(manifest.id);
          
          return (
            <button
              key={manifest.id}
              onClick={() => handleAddWidget(manifest.id)}
              className={clsx(
                'w-full p-3 rounded-lg border-2 border-dashed transition-all duration-200',
                'flex items-center gap-3 text-left group relative',
                hasCustomDefault 
                  ? 'border-yellow-300 bg-yellow-50 hover:border-yellow-400 hover:bg-yellow-100'
                  : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
              )}
            >
              {/* Varsayılanım Badge */}
              {hasCustomDefault && (
                <div className="absolute -top-1 -right-1 bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" />
                  Varsayılanım
                </div>
              )}
              
              <div className={clsx(
                'flex-shrink-0 p-2 rounded-lg transition-colors',
                hasCustomDefault 
                  ? 'bg-yellow-100 group-hover:bg-yellow-200' 
                  : 'bg-gray-100 group-hover:bg-blue-100'
              )}>
                <IconComponent className={clsx(
                  'w-5 h-5 transition-colors',
                  hasCustomDefault 
                    ? 'text-yellow-600 group-hover:text-yellow-700'
                    : 'text-gray-600 group-hover:text-blue-600'
                )} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className={clsx(
                  'font-medium transition-colors',
                  hasCustomDefault 
                    ? 'text-yellow-800 group-hover:text-yellow-900'
                    : 'text-gray-800 group-hover:text-blue-800'
                )}>
                  {manifest.name}
                </div>
                <div className={clsx(
                  'text-xs transition-colors',
                  hasCustomDefault 
                    ? 'text-yellow-600 group-hover:text-yellow-700'
                    : 'text-gray-500 group-hover:text-blue-600'
                )}>
                  {manifest.description}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {manifest.defaultSize.width}×{manifest.defaultSize.height}px
                  {hasCustomDefault && <span className="ml-2 text-yellow-600">• Özelleştirilmiş</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Palette alt bilgi */}
      <div className="mt-6 p-3 bg-gray-50 rounded-lg">
        <div className="text-xs text-gray-600">
          <div className="font-medium mb-1">İpucu:</div>
          <ul className="space-y-1">
            <li>• Widget'ları sürükleyerek taşıyabilirsiniz</li>
            <li>• Köşelerden tutarak boyutlandırabilirsiniz</li>
            <li>• X butonuyla silebilirsiniz</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
