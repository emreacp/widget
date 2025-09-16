import React, { useCallback, useEffect, useState } from 'react';
import { 
  Edit3, 
  Eye, 
  Trash2, 
  Grid,
  X,
  Sun,
  Moon,
  Share2,
  Copy,
} from 'lucide-react';
import { 
  useDashboardStore 
} from '@widget-dashboard/core';
import { useTheme } from '../hooks/useTheme';
import { clsx } from 'clsx';

/**
 * Toolbar - Ana araç çubuğu bileşeni
 */
export const Toolbar: React.FC = () => {
  const [showThemePanel, setShowThemePanel] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);
  const {
    isEditMode,
    toggleEditMode,
    clearDashboard,
    snapToGrid,
    toggleSnapToGrid,
    gridSize,
    setGridSize,
    widgets,
    selectedWidgetId,
  } = useDashboardStore();

  const {
    theme,
    setTheme,
    backgroundType,
    setBackgroundType,
    backgroundColor,
    setBackgroundColor,
    backgroundGradient,
    setBackgroundGradient,
    backgroundImage,
    setBackgroundImage,
  } = useTheme();

  // Export/Import ve Widget Import kaldırıldı


  // Escape ile modalları kapat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showThemePanel) setShowThemePanel(false);
        if (showSharePanel) setShowSharePanel(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showThemePanel, showSharePanel]);

  // Dashboard temizleme
  const handleClear = useCallback(() => {
    if (widgets.length === 0) return;
    
    const confirmed = confirm(
      'Tüm widget\'ları silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.'
    );
    
    if (confirmed) {
      clearDashboard();
    }
  }, [clearDashboard, widgets.length]);

  // Grid boyutu değişikliği
  const handleGridSizeChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const size = parseInt(e.target.value, 10);
      setGridSize(size);
    },
    [setGridSize]
  );

  return (
    <div className={`border-b px-4 py-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between">
        {/* Sol taraf - Ana kontroller */}
        <div className="flex items-center gap-3">
          {/* Edit/View modu */}
          <button
            onClick={toggleEditMode}
            className={clsx(
              'flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-all',
              {
                'bg-blue-500 text-white shadow-sm': isEditMode,
                'bg-gray-100 text-gray-700 hover:bg-gray-200': !isEditMode,
              }
            )}
          >
            {isEditMode ? (
              <>
                <Edit3 className="w-4 h-4" />
                Düzenleme
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                Görüntüleme
              </>
            )}
          </button>

          {/* Ayırıcı */}
          <div className="w-px h-6 bg-gray-300" />

          {/* Export/Import kaldırıldı */}

          {/* Ayırıcı */}
          <div className="w-px h-6 bg-gray-300" />

          {/* Theme Panel */}
          <button
            onClick={() => setShowThemePanel(true)}
            className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
              theme === 'dark' 
                ? 'text-yellow-400 hover:bg-gray-700' 
                : 'text-purple-600 hover:bg-purple-50'
            }`}
            title="Tema ve Arka Plan"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            Tema
          </button>

          {/* Widget Paylaşma */}
          {selectedWidgetId && (
            <button
              onClick={() => setShowSharePanel(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-green-600 hover:bg-green-50"
              title="Widget Paylaş"
            >
              <Share2 className="w-4 h-4" />
              Paylaş
            </button>
          )}

          {/* Widget Import kaldırıldı */}


          {/* Ayırıcı */}
          <div className="w-px h-6 bg-gray-300" />

          {/* Temizle */}
          <button
            onClick={handleClear}
            disabled={widgets.length === 0}
            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Tüm Widget'ları Sil"
          >
            <Trash2 className="w-4 h-4" />
            Temizle
          </button>
        </div>

        {/* Sağ taraf - Grid ayarları */}
        <div className="flex items-center gap-3">
          {isEditMode && (
            <>
              {/* Grid toggle */}
              <button
                onClick={toggleSnapToGrid}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                  {
                    'bg-green-500 text-white': snapToGrid,
                    'bg-gray-100 text-gray-700 hover:bg-gray-200': !snapToGrid,
                  }
                )}
                title="Grid'e Hizalama"
              >
                <Grid className="w-4 h-4" />
                Grid
              </button>

              {/* Grid boyutu */}
              {snapToGrid && (
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Boyut:</label>
                  <select
                    value={gridSize}
                    onChange={handleGridSizeChange}
                    className="text-sm border border-gray-300 rounded px-2 py-1 bg-white"
                  >
                    <option value={10}>10px</option>
                    <option value={20}>20px</option>
                    <option value={25}>25px</option>
                    <option value={50}>50px</option>
                  </select>
                </div>
              )}
            </>
          )}

          {/* Widget sayısı */}
          <div className="text-sm text-gray-500">
            {widgets.length} widget
          </div>
        </div>
      </div>

      {/* Theme Panel Modal */}
      {showThemePanel && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowThemePanel(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`rounded-lg p-6 w-96 max-h-[80vh] overflow-y-auto ${
            theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white'
          }`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Tema ve Arka Plan</h3>
              <button
                onClick={() => setShowThemePanel(false)}
                className={`p-1 rounded-lg hover:bg-gray-100 ${
                  theme === 'dark' ? 'hover:bg-gray-700' : ''
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Theme Toggle */}
              <div>
                <label className="block text-sm font-medium mb-3">Tema Modu</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTheme('light')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                      theme === 'light'
                        ? 'bg-blue-500 text-white'
                        : theme === 'dark' 
                        ? 'bg-gray-700 hover:bg-gray-600' 
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    Açık
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                      theme === 'dark'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    Koyu
                  </button>
                </div>
              </div>

              {/* Background Type */}
              <div>
                <label className="block text-sm font-medium mb-3">Arka Plan Tipi</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['solid', 'gradient', 'image', 'pattern'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setBackgroundType(type)}
                      className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                        backgroundType === type
                          ? 'bg-blue-500 text-white'
                          : theme === 'dark' 
                          ? 'bg-gray-700 hover:bg-gray-600' 
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {type === 'solid' ? 'Düz' : type === 'gradient' ? 'Gradyan' : type === 'image' ? 'Resim' : 'Desen'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Background Color */}
              {(backgroundType === 'solid' || backgroundType === 'pattern') && (
                <div>
                  <label className="block text-sm font-medium mb-3">Arka Plan Rengi</label>
                  
                  {/* Renk input'u */}
                  <div className="mb-3">
                    <input
                      type="color"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                      title="Renk seçin"
                    />
                  </div>
                  
                  {/* Hazır renkler */}
                  <div className="flex gap-2 flex-wrap">
                    {[
                      '#f3f4f6', '#e5e7eb', '#d1d5db',
                      '#3b82f6', '#1d4ed8', '#1e40af',
                      '#10b981', '#059669', '#047857',
                      '#f59e0b', '#d97706', '#b45309',
                      '#ef4444', '#dc2626', '#b91c1c',
                      '#8b5cf6', '#7c3aed', '#6d28d9'
                    ].map((color) => (
                      <button
                        key={color}
                        onClick={() => setBackgroundColor(color)}
                        className={`w-8 h-8 rounded-lg border-2 transition-all ${
                          backgroundColor === color ? 'border-white shadow-lg scale-110' : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                  
                  {/* Mevcut renk gösterimi */}
                  <div className="mt-2 text-xs text-gray-500">
                    Seçili renk: {backgroundColor}
                  </div>
                </div>
              )}

              {/* Image Upload */}
              {backgroundType === 'image' && (
                <div>
                  <label className="block text-sm font-medium mb-3">Arka Plan Resmi</label>
                  <div className="space-y-3">
                    <input
                      type="url"
                      value={backgroundImage}
                      onChange={(e) => setBackgroundImage(e.target.value)}
                      placeholder="Resim URL'si girin..."
                      className={`w-full px-3 py-2 border rounded-lg text-sm ${
                        theme === 'dark' 
                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                      }`}
                    />
                    <div className="text-xs text-gray-500">
                      Desteklenen formatlar: JPG, PNG, GIF, WebP
                    </div>
                    
                    {/* Test resimleri */}
                    <div className="space-y-2">
                      <div className="text-xs text-gray-500">Hızlı test resimleri:</div>
                      <div className="flex gap-2 flex-wrap">
                        {[
                          'https://picsum.photos/800/600?random=1',
                          'https://picsum.photos/800/600?random=2',
                          'https://picsum.photos/800/600?random=3',
                          'https://via.placeholder.com/800x600/3b82f6/ffffff?text=Test+Image'
                        ].map((url, index) => (
                          <button
                            key={index}
                            onClick={() => setBackgroundImage(url)}
                            className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded border"
                          >
                            Test {index + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {backgroundImage && (
                      <div className="mt-2">
                        <div className="text-xs text-gray-500 mb-2">Önizleme:</div>
                        <div 
                          className="w-full h-20 rounded-lg border border-gray-300 bg-cover bg-center bg-no-repeat"
                          style={{ backgroundImage: `url(${backgroundImage})` }}
                        />
                        <div className="text-xs text-gray-400 mt-1 break-all">
                          {backgroundImage}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Gradient Presets */}
              {backgroundType === 'gradient' && (
                <div>
                  <label className="block text-sm font-medium mb-3">Gradyan Seçimi</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                    ].map((gradient, index) => (
                      <button
                        key={index}
                        onClick={() => setBackgroundGradient(gradient)}
                        className={`h-12 rounded-lg border-2 transition-all ${
                          backgroundGradient === gradient ? 'border-white shadow-lg scale-105' : 'border-gray-300'
                        }`}
                        style={{ background: gradient }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
              <button
                onClick={() => setShowThemePanel(false)}
                className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Widget Paylaşma Panel */}
      {showSharePanel && selectedWidgetId && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowSharePanel(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Widget Paylaş
                </h3>
                <button
                  onClick={() => setShowSharePanel(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {(() => {
                const selectedWidget = widgets.find(w => w.id === selectedWidgetId);
                if (!selectedWidget) return null;

                const widgetData = {
                  type: selectedWidget.type,
                  config: selectedWidget.config,
                  size: selectedWidget.size,
                  background: selectedWidget.background,
                  manifest: {
                    name: selectedWidget.type.charAt(0).toUpperCase() + selectedWidget.type.slice(1),
                    version: '1.0.0',
                    description: `${selectedWidget.type} widget'ı`,
                  }
                };

                const usageSnippet = `// Başka projede kullanmak için örnek kod\n` +
`import { useDashboardStore } from '@widget-dashboard/core';\n\n` +
`// 1) Widget verisi (paylaşılan)\n` +
`const sharedWidget = ${JSON.stringify(widgetData, null, 2)};\n\n` +
`// 2) Store'a ekleme (örnek component içinde)\n` +
`function AddSharedWidgetButton() {\n` +
`  const addWidget = useDashboardStore((s) => s.addWidget);\n` +
`  return (\n` +
`    <button onClick={() => addWidget({\n` +
`      type: sharedWidget.type,\n` +
`      config: sharedWidget.config,\n` +
`      size: sharedWidget.size,\n` +
`      background: sharedWidget.background,\n` +
`      position: { x: 60, y: 60 },\n` +
`      isVisible: true,\n` +
`    })}>Paylaşılan Widget'ı Ekle</button>\n` +
`  );\n` +
`}`;

                const handleCopyToClipboard = async () => {
                  try {
                    await navigator.clipboard.writeText(usageSnippet);
                    alert('Kullanım kodu panoya kopyalandı!');
                  } catch (err) {
                    console.error('Kopyalama hatası:', err);
                    alert('Kopyalama başarısız!');
                  }
                };

                return (
                  <div className="space-y-4">
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <div className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                        Widget: <span className="font-medium">{selectedWidget.type}</span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Bu widget'ı başka projelerinizde kullanabilirsiniz
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="text-xs text-gray-600 dark:text-gray-300">Kullanım Kodu:</div>
                      <pre className={`text-xs p-3 rounded border ${theme === 'dark' ? 'bg-gray-900 border-gray-700 text-gray-200' : 'bg-gray-50 border-gray-200 text-gray-800'}`}>
                        <code>{usageSnippet}</code>
                      </pre>
                      <button
                        onClick={handleCopyToClipboard}
                        className="w-full flex items-center justify-center gap-2 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                        Kodu Kopyala
                      </button>
                    </div>

                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                      <div className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-1">
                        Kullanım Notu:
                      </div>
                      <div className="text-xs text-yellow-700 dark:text-yellow-300">
                        Bu kodu başka projede kullanarak widget'ı store'a ekleyebilirsiniz. 
                        Widget'ın son hali (ayarlar, boyut, arka plan) dahildir.
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
                <button
                  onClick={() => setShowSharePanel(false)}
                  className="w-full bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
