import React, { useState, useEffect, useCallback } from 'react';
import { Cloud, Sun, CloudRain, Wind, Thermometer } from 'lucide-react';
import { WidgetProps, WidgetManifest } from '@widget-dashboard/core';
import './WeatherWidget.css';

// Hava durumu widget'ının konfigürasyon tipi
interface WeatherConfig {
  city: string;
  unit: 'celsius' | 'fahrenheit';
  showDetails: boolean;
  updateInterval: number; // dakika
}

// Varsayılan konfigürasyon
const defaultConfig: WeatherConfig = {
  city: 'Istanbul',
  unit: 'celsius',
  showDetails: true,
  updateInterval: 30,
};

// Mock hava durumu verisi (gerçek projede API kullanılır)
const mockWeatherData = {
  Istanbul: {
    temperature: 22,
    condition: 'sunny',
    humidity: 65,
    windSpeed: 12,
    description: 'Güneşli',
  },
  Ankara: {
    temperature: 18,
    condition: 'cloudy',
    humidity: 70,
    windSpeed: 8,
    description: 'Bulutlu',
  },
  Izmir: {
    temperature: 25,
    condition: 'rainy',
    humidity: 80,
    windSpeed: 15,
    description: 'Yağmurlu',
  },
};

/**
 * Weather Widget - Hava durumu göstergesi
 */
export const WeatherWidget: React.FC<WidgetProps> = ({
  config,
}) => {
  const widgetConfig: WeatherConfig = { ...defaultConfig, ...config };
  const [weatherData, setWeatherData] = useState(mockWeatherData[widgetConfig.city as keyof typeof mockWeatherData]);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Hava durumu verilerini güncelle
  const updateWeatherData = useCallback(() => {
    const data = mockWeatherData[widgetConfig.city as keyof typeof mockWeatherData];
    if (data) {
      setWeatherData(data);
      setLastUpdate(new Date());
    }
  }, [widgetConfig.city]);

  // Otomatik güncelleme
  useEffect(() => {
    updateWeatherData();
    const interval = setInterval(updateWeatherData, widgetConfig.updateInterval * 60 * 1000);
    return () => clearInterval(interval);
  }, [updateWeatherData, widgetConfig.updateInterval]);

  // Şehir değişikliği

  // Sıcaklık dönüştürme
  const getTemperature = () => {
    if (widgetConfig.unit === 'fahrenheit') {
      return Math.round((weatherData.temperature * 9/5) + 32);
    }
    return weatherData.temperature;
  };

  // Hava durumu ikonu
  const getWeatherIcon = () => {
    switch (weatherData.condition) {
      case 'sunny':
        return <Sun className="w-12 h-12 text-yellow-500" />;
      case 'cloudy':
        return <Cloud className="w-12 h-12 text-gray-500" />;
      case 'rainy':
        return <CloudRain className="w-12 h-12 text-blue-500" />;
      default:
        return <Sun className="w-12 h-12 text-yellow-500" />;
    }
  };

  return (
    <div className={`weather-widget weather-widget--${weatherData.condition}`}>
      {/* Ana hava durumu göstergesi */}
      <div className="weather-widget__main">
        {/* Şehir adı */}
        <h3 className="weather-widget__city">
          {widgetConfig.city}
        </h3>

        {/* Hava durumu ikonu ve sıcaklık */}
        <div className="weather-widget__display">
          <div className="weather-widget__icon">
            {getWeatherIcon()}
          </div>
          <div>
            <div className="weather-widget__temperature">
              {getTemperature()}°{widgetConfig.unit === 'celsius' ? 'C' : 'F'}
            </div>
            <div className="weather-widget__description">
              {weatherData.description}
            </div>
          </div>
        </div>

        {/* Detaylı bilgiler */}
        {widgetConfig.showDetails && (
          <div className="weather-widget__details">
            <div className="weather-widget__detail">
              <Thermometer className="weather-widget__detail-icon" />
              <span>Nem: {weatherData.humidity}%</span>
            </div>
            <div className="weather-widget__detail">
              <Wind className="weather-widget__detail-icon" />
              <span>Rüzgar: {weatherData.windSpeed} km/h</span>
            </div>
          </div>
        )}

        {/* Son güncelleme */}
        <div className="weather-widget__update">
          Son güncelleme: {lastUpdate.toLocaleTimeString('tr-TR', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </div>
      </div>
    </div>
  );
};

// Widget manifest'i
export const weatherManifest: WidgetManifest = {
  id: 'weather',
  name: 'Hava Durumu',
  description: 'Şehir bazlı hava durumu bilgisi',
  version: '1.0.0',
  author: 'Widget Dashboard',
  icon: 'Cloud',
  defaultSize: { width: 280, height: 220 },
  minSize: { width: 220, height: 180 },
  maxSize: { width: 400, height: 300 },
  resizable: true,
  configSchema: {
    type: 'object',
    properties: {
      city: {
        type: 'string',
        title: 'Şehir',
        enum: ['Istanbul', 'Ankara', 'Izmir'],
        default: 'Istanbul',
      },
      unit: {
        type: 'string',
        title: 'Sıcaklık Birimi',
        enum: ['celsius', 'fahrenheit'],
        default: 'celsius',
      },
      showDetails: {
        type: 'boolean',
        title: 'Detayları Göster',
        default: true,
      },
      updateInterval: {
        type: 'number',
        title: 'Güncelleme Aralığı (dakika)',
        minimum: 5,
        maximum: 120,
        default: 30,
      },
    },
  },
};
