import React, { useState, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
// @ts-ignore
import { WidgetManifest } from '@widget-dashboard/core';

// Widget props interface - BaseWidgetProps'tan türetilmiş
interface WidgetProps {
  config: Record<string, any>;
  onConfigChange: (config: Record<string, any>) => void;
  isEditMode?: boolean;
}

// Takvim widget'ının konfigürasyon tipi
interface CalendarConfig {
  selectedDate: string | null;
  highlightToday: boolean;
  firstDayOfWeek: 0 | 1; // 0: Pazar, 1: Pazartesi
  showWeekNumbers: boolean;
}

// Varsayılan konfigürasyon
const defaultConfig: CalendarConfig = {
  selectedDate: null,
  highlightToday: true,
  firstDayOfWeek: 1, // Pazartesi
  showWeekNumbers: false,
};

// Türkçe ay isimleri
const monthNames = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

// Türkçe gün isimleri
const dayNamesShort = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
const dayNamesShortSundayFirst = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];

/**
 * Calendar Widget - Basit takvim
 */
export const CalendarWidget: React.FC<WidgetProps> = ({
  config = {},
  onConfigChange,
  isEditMode = false,
}) => {
  const widgetConfig: CalendarConfig = { ...defaultConfig, ...config };
  const [currentDate, setCurrentDate] = useState(new Date());

  // Mevcut ayın ilk gününü al
  const firstDayOfMonth = useMemo(() => {
    return new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  }, [currentDate]);

  // Mevcut ayın son gününü al
  const lastDayOfMonth = useMemo(() => {
    return new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  }, [currentDate]);

  // Takvim günlerini hesapla
  const calendarDays = useMemo(() => {
    const days: (Date | null)[] = [];
    
    // Ayın ilk gününün haftanın hangi günü olduğunu bul
    let firstDayWeekday = firstDayOfMonth.getDay();
    
    // İlk gün ayarına göre düzelt
    if (widgetConfig.firstDayOfWeek === 1) {
      firstDayWeekday = firstDayWeekday === 0 ? 6 : firstDayWeekday - 1;
    }

    // Önceki ayın günlerini ekle (boş)
    for (let i = 0; i < firstDayWeekday; i++) {
      days.push(null);
    }

    // Mevcut ayın günlerini ekle
    for (let day = 1; day <= lastDayOfMonth.getDate(); day++) {
      days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
    }

    return days;
  }, [firstDayOfMonth, lastDayOfMonth, currentDate, widgetConfig.firstDayOfWeek]);

  // Önceki aya git
  const handlePreviousMonth = useCallback(() => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }, []);

  // Sonraki aya git
  const handleNextMonth = useCallback(() => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }, []);

  // Gün seçimi
  const handleDateSelect = useCallback(
    (date: Date) => {
      const dateString = date.toISOString().split('T')[0];
      const newConfig = {
        ...widgetConfig,
        selectedDate: widgetConfig.selectedDate === dateString ? null : dateString,
      };
      onConfigChange(newConfig);
    },
    [widgetConfig, onConfigChange]
  );

  // Bugünü vurgulama ayarı
  const handleToggleHighlightToday = useCallback(() => {
    const newConfig = {
      ...widgetConfig,
      highlightToday: !widgetConfig.highlightToday,
    };
    onConfigChange(newConfig);
  }, [widgetConfig, onConfigChange]);

  // Haftanın ilk günü ayarı
  const handleFirstDayChange = useCallback(
    (firstDay: 0 | 1) => {
      const newConfig = {
        ...widgetConfig,
        firstDayOfWeek: firstDay,
      };
      onConfigChange(newConfig);
    },
    [widgetConfig, onConfigChange]
  );

  // Bugünün tarihi
  const today = new Date();
  const todayString = today.toISOString().split('T')[0];

  // Günün stilini belirle
  const getDayClassName = (date: Date | null): string => {
    if (!date) return 'invisible';

    const dateString = date.toISOString().split('T')[0];
    const isToday = dateString === todayString;
    const isSelected = dateString === widgetConfig.selectedDate;
    
    let className = 'w-8 h-8 flex items-center justify-center text-sm cursor-pointer rounded transition-colors ';
    
    if (isSelected) {
      className += 'bg-blue-500 text-white ';
    } else if (isToday && widgetConfig.highlightToday) {
      className += 'bg-blue-100 text-blue-800 font-semibold ';
    } else {
      className += 'hover:bg-gray-100 text-gray-700 ';
    }
    
    return className;
  };

  // Gün isimlerini al
  const dayNames = widgetConfig.firstDayOfWeek === 1 ? dayNamesShort : dayNamesShortSundayFirst;

  return (
    <div className="h-full flex flex-col">
      {/* Ayarlar paneli - sadece edit modunda */}
      {isEditMode && (
        <div className="mb-3 p-2 bg-gray-50 rounded border">
          <div className="grid grid-cols-1 gap-2 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={widgetConfig.highlightToday}
                onChange={handleToggleHighlightToday}
                className="w-3 h-3"
              />
              Bugünü vurgula
            </label>
            
            <div>
              <span className="block text-gray-600 mb-1">Haftanın ilk günü:</span>
              <div className="flex gap-1">
                <button
                  onClick={() => handleFirstDayChange(1)}
                  className={`px-2 py-1 rounded text-xs transition-colors ${
                    widgetConfig.firstDayOfWeek === 1
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Pazartesi
                </button>
                <button
                  onClick={() => handleFirstDayChange(0)}
                  className={`px-2 py-1 rounded text-xs transition-colors ${
                    widgetConfig.firstDayOfWeek === 0
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Pazar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Takvim başlığı */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handlePreviousMonth}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
          aria-label="Önceki ay"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        
        <h3 className="font-semibold text-gray-800">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        
        <button
          onClick={handleNextMonth}
          className="p-1 hover:bg-gray-100 rounded transition-colors"
          aria-label="Sonraki ay"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Haftanın günleri */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map((dayName) => (
          <div
            key={dayName}
            className="h-8 flex items-center justify-center text-xs font-medium text-gray-500"
          >
            {dayName}
          </div>
        ))}
      </div>

      {/* Takvim günleri */}
      <div className="grid grid-cols-7 gap-1 flex-1">
        {calendarDays.map((date, index) => (
          <div key={index} className={getDayClassName(date)}>
            {date && (
              <button
                onClick={() => handleDateSelect(date)}
                className="w-full h-full flex items-center justify-center"
                aria-label={`${date.getDate()} ${monthNames[date.getMonth()]}`}
              >
                {date.getDate()}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Alt bilgi */}
      {widgetConfig.selectedDate && (
        <div className="mt-2 pt-2 border-t text-xs text-gray-500 text-center">
          Seçili: {new Date(widgetConfig.selectedDate + 'T00:00:00').toLocaleDateString('tr-TR')}
        </div>
      )}
    </div>
  );
};

// Widget manifest'i
export const calendarManifest: WidgetManifest = {
  id: 'calendar',
  name: 'Takvim',
  description: 'Basit takvim widget\'ı',
  version: '1.0.0',
  author: 'Widget Dashboard',
  icon: 'Calendar',
  defaultSize: { width: 280, height: 320 },
  minSize: { width: 250, height: 280 },
  maxSize: { width: 400, height: 500 },
  resizable: true,
  configSchema: {
    type: 'object',
    properties: {
      selectedDate: {
        type: 'string',
        title: 'Seçili Tarih',
        format: 'date',
      },
      highlightToday: {
        type: 'boolean',
        title: 'Bugünü Vurgula',
        default: true,
      },
      firstDayOfWeek: {
        type: 'number',
        title: 'Haftanın İlk Günü',
        enum: [0, 1],
        enumNames: ['Pazar', 'Pazartesi'],
        default: 1,
      },
      showWeekNumbers: {
        type: 'boolean',
        title: 'Hafta Numaralarını Göster',
        default: false,
      },
    },
  },
};