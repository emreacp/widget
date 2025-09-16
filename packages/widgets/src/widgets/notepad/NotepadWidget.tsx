import React, { useState, useCallback } from 'react';
import { WidgetProps, WidgetManifest } from '@widget-dashboard/core';
import './NotepadWidget.css';

// Notepad widget'ının konfigürasyon tipi
export interface NotepadConfig {
  text: string;
  fontSize: number;
  fontFamily: string;
  theme: 'light' | 'dark' | 'paper';
  lineNumbers: boolean;
}

// Varsayılan konfigürasyon
const defaultConfig: NotepadConfig = {
  text: '',
  fontSize: 14,
  fontFamily: 'system-ui',
  theme: 'light',
  lineNumbers: false,
};

/**
 * Notepad Widget - Gelişmiş metin editörü
 * Dark/Light tema desteği ve satır numaraları
 */
export const NotepadWidget: React.FC<WidgetProps> = ({
  config,
  onConfigChange,
}) => {
  const widgetConfig: NotepadConfig = { ...defaultConfig, ...config };
  const [localText, setLocalText] = useState(widgetConfig.text);

  // Metin değişikliklerini handle et
  const handleTextChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newText = e.target.value;
      setLocalText(newText);
      
      // Konfigürasyonu güncelle
      onConfigChange({
        ...widgetConfig,
        text: newText,
      });
    },
    [widgetConfig, onConfigChange]
  );

  // Font boyutu değişikliği

  // Satır sayısını hesapla
  const lineCount = localText.split('\n').length;
  const lineNumbers = Array.from({ length: Math.max(lineCount, 10) }, (_, i) => i + 1);

  return (
    <div className={`notepad-widget notepad-widget--${widgetConfig.theme}`}>
      {/* Metin editörü */}
      <div className="notepad-widget__editor">
        {widgetConfig.lineNumbers && (
          <div className="notepad-widget__line-numbers">
            {lineNumbers.map((num) => (
              <div key={num} className="line-number">
                {num}
              </div>
            ))}
          </div>
        )}
        
        <textarea
          value={localText}
          onChange={handleTextChange}
          placeholder="Notlarınızı buraya yazın..."
          className="notepad-widget__textarea"
          style={{
            fontSize: `${widgetConfig.fontSize}px`,
            fontFamily: widgetConfig.fontFamily,
            paddingLeft: widgetConfig.lineNumbers ? '8px' : '12px',
          }}
          spellCheck={false}
        />
      </div>
    </div>
  );
};

// Widget manifest'i
export const notepadManifest: WidgetManifest = {
  id: 'notepad',
  name: 'Not Defteri',
  description: 'Gelişmiş metin editörü widget\'ı',
  version: '1.0.0',
  author: 'Widget Dashboard',
  icon: 'FileText',
  defaultSize: { width: 320, height: 240 },
  minSize: { width: 250, height: 180 },
  maxSize: { width: 600, height: 500 },
  resizable: true,
  configSchema: {
    type: 'object',
    properties: {
      text: {
        type: 'string',
        title: 'Metin İçeriği',
        description: 'Not defterindeki metin',
      },
      fontSize: {
        type: 'number',
        title: 'Font Boyutu',
        description: 'Metin font boyutu (px)',
        minimum: 10,
        maximum: 24,
        default: 14,
      },
      fontFamily: {
        type: 'string',
        title: 'Font Ailesi',
        description: 'Metin font ailesi',
        default: 'system-ui',
      },
      theme: {
        type: 'string',
        title: 'Tema',
        enum: ['light', 'dark', 'paper'],
        default: 'light',
      },
      lineNumbers: {
        type: 'boolean',
        title: 'Satır Numaraları',
        default: false,
      },
    },
  },
};
