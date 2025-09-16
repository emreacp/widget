import React, { useState, useEffect, useCallback } from 'react';
import { WidgetProps, WidgetManifest } from '@widget-dashboard/core';
import './ClockWidget.css';

// Clock widget'ının konfigürasyon tipi
export interface ClockConfig {
  format: '12h' | '24h';
  showSeconds: boolean;
  showDate: boolean;
  timezone: string;
  theme: 'light' | 'dark' | 'colorful';
}

// Varsayılan konfigürasyon
const defaultConfig: ClockConfig = {
  format: '24h',
  showSeconds: true,
  showDate: true,
  timezone: 'local',
  theme: 'light',
};

/**
 * Clock Widget - Dijital saat göstergesi
 * Gelişmiş tema desteği ve özelleştirme seçenekleri
 */
export const ClockWidget: React.FC<WidgetProps> = ({
  config,
}) => {
  const widgetConfig: ClockConfig = { ...defaultConfig, ...config };
  const [currentTime, setCurrentTime] = useState(new Date());

  // Saati güncelle
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Saat formatını ayarla
  const formatTime = useCallback((date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      ...(widgetConfig.showSeconds && { second: '2-digit' }),
      hour12: widgetConfig.format === '12h',
    };

    if (widgetConfig.timezone !== 'local') {
      options.timeZone = widgetConfig.timezone;
    }

    return date.toLocaleTimeString('tr-TR', options);
  }, [widgetConfig.format, widgetConfig.showSeconds, widgetConfig.timezone]);

  // Tarih formatını ayarla
  const formatDate = useCallback((date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };

    if (widgetConfig.timezone !== 'local') {
      options.timeZone = widgetConfig.timezone;
    }

    return date.toLocaleDateString('tr-TR', options);
  }, [widgetConfig.timezone]);

  // Konfigürasyon değişiklik handlers

  return (
    <div className={`clock-widget clock-widget--${widgetConfig.theme}`}>
      {/* Saat göstergesi */}
      <div className="clock-widget__display">
        <div className="clock-widget__time">
          {formatTime(currentTime)}
        </div>
        
        {widgetConfig.showDate && (
          <div className="clock-widget__date">
            {formatDate(currentTime)}
          </div>
        )}
      </div>
    </div>
  );
};

// Widget manifest'i
export const clockManifest: WidgetManifest = {
  id: 'clock',
  name: 'Dijital Saat',
  description: 'Özelleştirilebilir dijital saat widget\'ı',
  version: '1.0.0',
  author: 'Widget Dashboard',
  icon: 'Clock',
  defaultSize: { width: 280, height: 160 },
  minSize: { width: 200, height: 120 },
  maxSize: { width: 400, height: 200 },
  resizable: true,
  configSchema: {
    type: 'object',
    properties: {
      format: {
        type: 'string',
        title: 'Saat Formatı',
        enum: ['12h', '24h'],
        default: '24h',
      },
      showSeconds: {
        type: 'boolean',
        title: 'Saniye Göster',
        default: true,
      },
      showDate: {
        type: 'boolean',
        title: 'Tarih Göster',
        default: true,
      },
      theme: {
        type: 'string',
        title: 'Tema',
        enum: ['light', 'dark', 'colorful'],
        default: 'light',
      },
    },
  },
};
