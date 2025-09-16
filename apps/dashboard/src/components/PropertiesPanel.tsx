import { useState } from 'react';
import { 
  Settings, 
  Save, 
  RotateCcw, 
  Trash2, 
  Move, 
  Maximize2,
  Check
} from 'lucide-react';
import { useDashboardStore } from '@widget-dashboard/core';
import { getWidgetManifest } from '@widget-dashboard/widgets';

/**
 * Properties Panel - Seçili widget'ın ayarlarını düzenler
 */
export const PropertiesPanel: React.FC = () => {
  const [showToast, setShowToast] = useState<string | null>(null);
  
  const {
    selectedWidgetId,
    widgets,
    updateWidgetConfig,
    updateWidgetSize,
    updateWidgetPosition,
    updateWidgetBackground,
    removeWidget,
    saveUserDefault,
    resetUserDefault,
    hasUserDefault,
  } = useDashboardStore();

  const selectedWidget = widgets.find(w => w.id === selectedWidgetId);
  const hasCustomDefaults = selectedWidget ? hasUserDefault(selectedWidget.type) : false;

  // Toast gösterme
  const showToastMessage = (message: string) => {
    setShowToast(message);
    setTimeout(() => setShowToast(null), 3000);
  };

  // Widget yoksa panel gösterme
  if (!selectedWidget) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 p-6 flex items-center justify-center text-gray-500">
        <div className="text-center">
          <Settings className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">Bir widget seçin</p>
          <p className="text-xs text-gray-400 mt-1">Ayarları düzenlemek için</p>
        </div>
      </div>
    );
  }

  const manifest = getWidgetManifest(selectedWidget.type);

  // Varsayılan kaydetme
  const handleSaveDefault = () => {
    saveUserDefault(selectedWidget.type, selectedWidget.id);
    showToastMessage(`${selectedWidget.type} widget'ının varsayılanları kaydedildi!`);
  };

  // Fabrikaya sıfırlama
  const handleResetDefault = () => {
    resetUserDefault(selectedWidget.type);
    showToastMessage(`${selectedWidget.type} widget'ı fabrika ayarlarına sıfırlandı!`);
  };

  // Widget silme
  const handleDelete = () => {
    if (confirm('Bu widget\'ı silmek istediğinizden emin misiniz?')) {
      removeWidget(selectedWidget.id);
      showToastMessage('Widget silindi');
    }
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Settings className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{manifest?.name || selectedWidget.type}</h3>
            <p className="text-xs text-gray-500">Widget Ayarları</p>
          </div>
        </div>
        
        {/* Varsayılan durumu badge */}
        {hasCustomDefaults && (
          <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
            <Check className="w-3 h-3" />
            Varsayılanım
          </div>
        )}
      </div>

      {/* Properties */}
      <div className="flex-1 p-4 space-y-6 overflow-y-auto">
        {/* Boyut Ayarları */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Maximize2 className="w-4 h-4" />
            Boyut
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Genişlik</label>
              <input
                type="number"
                value={selectedWidget.size.width}
                onChange={(e) => updateWidgetSize(selectedWidget.id, { 
                  width: parseInt(e.target.value) || 0, 
                  height: selectedWidget.size.height 
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="100"
                max="800"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Yükseklik</label>
              <input
                type="number"
                value={selectedWidget.size.height}
                onChange={(e) => updateWidgetSize(selectedWidget.id, { 
                  width: selectedWidget.size.width,
                  height: parseInt(e.target.value) || 0 
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="100"
                max="600"
              />
            </div>
          </div>
        </div>

        {/* Pozisyon Ayarları */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Move className="w-4 h-4" />
            Pozisyon
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">X</label>
              <input
                type="number"
                value={selectedWidget.position.x}
                onChange={(e) => updateWidgetPosition(selectedWidget.id, { 
                  x: parseInt(e.target.value) || 0, 
                  y: selectedWidget.position.y 
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Y</label>
              <input
                type="number"
                value={selectedWidget.position.y}
                onChange={(e) => updateWidgetPosition(selectedWidget.id, { 
                  x: selectedWidget.position.x,
                  y: parseInt(e.target.value) || 0 
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
              />
            </div>
          </div>
        </div>

        {/* Widget Arka Plan Ayarları */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Settings className="w-4 h-4" />
            Widget Arka Planı
          </div>

          {/* Arka Plan Tipi */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Arka Plan Tipi</label>
            <select
              value={selectedWidget.background?.type || 'solid'}
              onChange={(e) => {
                const type = e.target.value as 'solid' | 'gradient' | 'image';
                updateWidgetBackground(selectedWidget.id, {
                  type,
                  color: type === 'solid' ? '#f3f4f6' : selectedWidget.background?.color,
                  gradient: type === 'gradient' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : selectedWidget.background?.gradient,
                  imageUrl: type === 'image' ? '' : selectedWidget.background?.imageUrl,
                });
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="solid">Düz Renk</option>
              <option value="gradient">Gradyan</option>
              <option value="image">Resim</option>
            </select>
          </div>

          {/* Düz Renk Seçimi */}
          {selectedWidget.background?.type === 'solid' && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">Renk</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={selectedWidget.background?.color || '#f3f4f6'}
                  onChange={(e) => updateWidgetBackground(selectedWidget.id, {
                    type: 'solid',
                    color: e.target.value,
                    gradient: selectedWidget.background?.gradient,
                    imageUrl: selectedWidget.background?.imageUrl,
                  })}
                  className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={selectedWidget.background?.color || '#f3f4f6'}
                  onChange={(e) => updateWidgetBackground(selectedWidget.id, {
                    type: 'solid',
                    color: e.target.value,
                    gradient: selectedWidget.background?.gradient,
                    imageUrl: selectedWidget.background?.imageUrl,
                  })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="#f3f4f6"
                />
              </div>
              {/* Hızlı renk paleti */}
              <div className="grid grid-cols-8 gap-1 mt-2">
                {['#ffffff','#f3f4f6','#e5e7eb','#d1d5db','#fecaca','#fde68a','#bbf7d0','#bfdbfe','#c4b5fd','#f0abfc','#fca5a5','#fdba74','#86efac','#93c5fd','#a7f3d0','#f9a8d4'].map((c) => (
                  <button
                    key={c}
                    onClick={() => updateWidgetBackground(selectedWidget.id, {
                      type: 'solid',
                      color: c,
                      gradient: selectedWidget.background?.gradient,
                      imageUrl: selectedWidget.background?.imageUrl,
                    })}
                    title={c}
                    className={`h-6 rounded border ${selectedWidget.background?.color === c ? 'border-blue-500' : 'border-gray-300'}`}
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Gradyan Seçimi */}
          {selectedWidget.background?.type === 'gradient' && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">Gradyan</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                ].map((gradient, index) => (
                  <button
                    key={index}
                    onClick={() => updateWidgetBackground(selectedWidget.id, {
                      type: 'gradient',
                      color: selectedWidget.background?.color,
                      gradient,
                      imageUrl: selectedWidget.background?.imageUrl,
                    })}
                    className={`h-8 rounded border-2 transition-all ${
                      selectedWidget.background?.gradient === gradient ? 'border-blue-500' : 'border-gray-300'
                    }`}
                    style={{ background: gradient }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Resim Seçimi */}
          {selectedWidget.background?.type === 'image' && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">Resim URL</label>
              <input
                type="url"
                value={selectedWidget.background?.imageUrl || ''}
                onChange={(e) => updateWidgetBackground(selectedWidget.id, {
                  type: 'image',
                  color: selectedWidget.background?.color,
                  gradient: selectedWidget.background?.gradient,
                  imageUrl: e.target.value
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://example.com/image.jpg"
              />
              {selectedWidget.background?.imageUrl && (
                <div className="mt-2">
                  <div className="text-xs text-gray-500 mb-1">Önizleme:</div>
                  <div 
                    className="w-full h-16 rounded border border-gray-300 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${selectedWidget.background.imageUrl})` }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Widget-Specific Ayarları */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Settings className="w-4 h-4" />
            Widget Ayarları
          </div>

          {/* Tema Seçimi */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Tema</label>
            <select
              value={selectedWidget.config.theme || 'light'}
              onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                ...selectedWidget.config,
                theme: e.target.value
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="light">Açık</option>
              <option value="dark">Koyu</option>
              <option value="colorful">Renkli</option>
            </select>
          </div>

          {/* Clock Widget Özel Ayarları */}
          {selectedWidget.type === 'clock' && (
            <>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Saat Formatı</label>
                <select
                  value={selectedWidget.config.format || '24h'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    format: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="12h">12 Saat</option>
                  <option value="24h">24 Saat</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-500">Saniye Göster</label>
                <input
                  type="checkbox"
                  checked={selectedWidget.config.showSeconds !== false}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    showSeconds: e.target.checked
                  })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-500">Tarih Göster</label>
                <input
                  type="checkbox"
                  checked={selectedWidget.config.showDate || false}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    showDate: e.target.checked
                  })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {/* Todo Widget Özel Ayarları */}
          {selectedWidget.type === 'todo' && (
            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-500">Tamamlanan Görevleri Göster</label>
              <input
                type="checkbox"
                checked={selectedWidget.config.showCompleted !== false}
                onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                  ...selectedWidget.config,
                  showCompleted: e.target.checked
                })}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </div>
          )}

          {/* Weather Widget Özel Ayarları */}
          {selectedWidget.type === 'weather' && (
            <>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Şehir</label>
                <select
                  value={selectedWidget.config.city || 'Istanbul'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    city: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Istanbul">İstanbul</option>
                  <option value="Ankara">Ankara</option>
                  <option value="Izmir">İzmir</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Sıcaklık Birimi</label>
                <select
                  value={selectedWidget.config.unit || 'celsius'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    unit: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="celsius">Celsius (°C)</option>
                  <option value="fahrenheit">Fahrenheit (°F)</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-500">Detayları Göster</label>
                <input
                  type="checkbox"
                  checked={selectedWidget.config.showDetails !== false}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    showDetails: e.target.checked
                  })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {/* Calculator Widget Özel Ayarları */}
          {selectedWidget.type === 'calculator' && (
            <>
              {/* Hesap Makinesi Renk Ayarları */}
              <div>
                <label className="block text-xs text-gray-500 mb-1">Sayı Butonları</label>
                <input
                  type="color"
                  value={selectedWidget.config.numberButtonColor || '#333333'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    numberButtonColor: e.target.value
                  })}
                  className="w-full h-8 border border-gray-300 rounded cursor-pointer"
                />
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Operatör Butonları</label>
                <input
                  type="color"
                  value={selectedWidget.config.operatorButtonColor || '#ff9500'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    operatorButtonColor: e.target.value
                  })}
                  className="w-full h-8 border border-gray-300 rounded cursor-pointer"
                />
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Fonksiyon Butonları</label>
                <input
                  type="color"
                  value={selectedWidget.config.functionButtonColor || '#a6a6a6'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    functionButtonColor: e.target.value
                  })}
                  className="w-full h-8 border border-gray-300 rounded cursor-pointer"
                />
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Ekran Arka Planı</label>
                <input
                  type="color"
                  value={selectedWidget.config.displayColor || '#ffffff'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    displayColor: e.target.value
                  })}
                  className="w-full h-8 border border-gray-300 rounded cursor-pointer"
                />
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Widget Arka Planı</label>
                <input
                  type="color"
                  value={selectedWidget.config.backgroundColor || '#f0f0f0'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    backgroundColor: e.target.value
                  })}
                  className="w-full h-8 border border-gray-300 rounded cursor-pointer"
                />
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Metin Rengi</label>
                <input
                  type="color"
                  value={selectedWidget.config.textColor || '#000000'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    textColor: e.target.value
                  })}
                  className="w-full h-8 border border-gray-300 rounded cursor-pointer"
                />
              </div>
              
              {/* Hızlı Renk Şemaları */}
              <div>
                <label className="block text-xs text-gray-500 mb-2">Hazır Temalar</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => updateWidgetConfig(selectedWidget.id, {
                      ...selectedWidget.config,
                      numberButtonColor: '#333333',
                      operatorButtonColor: '#ff9500',
                      functionButtonColor: '#a6a6a6',
                      displayColor: '#ffffff',
                      backgroundColor: '#f0f0f0',
                      textColor: '#000000'
                    })}
                    className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border"
                  >
                    iOS
                  </button>
                  <button
                    onClick={() => updateWidgetConfig(selectedWidget.id, {
                      ...selectedWidget.config,
                      numberButtonColor: '#2d3748',
                      operatorButtonColor: '#4299e1',
                      functionButtonColor: '#718096',
                      displayColor: '#1a202c',
                      backgroundColor: '#2d3748',
                      textColor: '#ffffff'
                    })}
                    className="px-2 py-1 text-xs bg-gray-800 text-white hover:bg-gray-700 rounded border"
                  >
                    Koyu
                  </button>
                  <button
                    onClick={() => updateWidgetConfig(selectedWidget.id, {
                      ...selectedWidget.config,
                      numberButtonColor: '#805ad5',
                      operatorButtonColor: '#e53e3e',
                      functionButtonColor: '#38b2ac',
                      displayColor: '#fbb6ce',
                      backgroundColor: '#fed7e2',
                      textColor: '#2d3748'
                    })}
                    className="px-2 py-1 text-xs bg-pink-200 hover:bg-pink-300 rounded border"
                  >
                    Renkli
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Notepad Widget Özel Ayarları */}
          {selectedWidget.type === 'notepad' && (
            <>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Font Boyutu</label>
                <select
                  value={selectedWidget.config.fontSize || 14}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    fontSize: parseInt(e.target.value)
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={10}>10px</option>
                  <option value={12}>12px</option>
                  <option value={14}>14px</option>
                  <option value={16}>16px</option>
                  <option value={18}>18px</option>
                  <option value={20}>20px</option>
                  <option value={22}>22px</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Font Ailesi</label>
                <select
                  value={selectedWidget.config.fontFamily || 'system-ui'}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    fontFamily: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="system-ui">Sistem</option>
                  <option value="'Courier New', monospace">Courier</option>
                  <option value="'Monaco', monospace">Monaco</option>
                  <option value="'Times New Roman', serif">Times</option>
                </select>
              </div>
              
              <div className="flex items-center justify-between">
                <label className="text-xs text-gray-500">Satır Numaraları</label>
                <input
                  type="checkbox"
                  checked={selectedWidget.config.lineNumbers || false}
                  onChange={(e) => updateWidgetConfig(selectedWidget.id, {
                    ...selectedWidget.config,
                    lineNumbers: e.target.checked
                  })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 border-t border-gray-200 space-y-2">
        <button
          onClick={handleSaveDefault}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Save className="w-4 h-4" />
          Varsayılan Olarak Kaydet
        </button>
        
        {hasCustomDefaults && (
          <button
            onClick={handleResetDefault}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Fabrikaya Sıfırla
          </button>
        )}
        
        <button
          onClick={handleDelete}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Widget'ı Sil
        </button>
      </div>

      {/* Toast */}
      {showToast && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50">
          <Check className="w-4 h-4" />
          {showToast}
        </div>
      )}
    </div>
  );
};
