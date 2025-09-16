// React import kaldırıldı - JSX transform kullanıyor
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { WidgetPalette } from './components/WidgetPalette';
import { PropertiesPanel } from './components/PropertiesPanel';
import { useDashboardStore } from '@widget-dashboard/core';
import { useTheme } from './hooks/useTheme';

/**
 * Ana uygulama bileşeni
 */
function App() {
  const { isEditMode, selectedWidgetId } = useDashboardStore();
  const { theme, backgroundType, backgroundColor, backgroundGradient, backgroundPattern, backgroundImage } = useTheme();


  const getBackgroundStyle = () => {
    switch (backgroundType) {
      case 'gradient':
        return { 
          background: backgroundGradient,
          minHeight: '100vh'
        };
      case 'solid':
        return { 
          backgroundColor: backgroundColor,
          minHeight: '100vh'
        };
      case 'image':
        return {
          backgroundImage: backgroundImage ? `url(${backgroundImage})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundColor: backgroundColor, // Fallback color
          minHeight: '100vh'
        };
      case 'pattern':
        return { 
          backgroundColor: backgroundColor,
          backgroundImage: backgroundPattern === 'dots' 
            ? 'radial-gradient(circle, rgba(0,0,0,0.1) 1px, transparent 1px)'
            : 'linear-gradient(45deg, rgba(0,0,0,0.05) 25%, transparent 25%)',
          backgroundSize: backgroundPattern === 'dots' ? '20px 20px' : '20px 20px',
          minHeight: '100vh'
        };
      default:
        return { 
          backgroundColor: backgroundColor,
          minHeight: '100vh'
        };
    }
  };

  const backgroundStyle = getBackgroundStyle();
  
  return (
    <div className={`h-screen flex flex-col ${theme === 'dark' ? 'dark' : ''}`}>
      <div 
        className="h-full flex flex-col" 
        style={backgroundStyle}
      >
      {/* Başlık ve araç çubuğu */}
      <header className="flex-shrink-0">
        <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200'} border-b px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Widget Dashboard
              </h1>
              <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                Sürüklenebilir ve özelleştirilebilir widget sistemi
              </p>
            </div>
            
            <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              {isEditMode ? 'Düzenleme Modu' : 'Görüntüleme Modu'}
            </div>
          </div>
        </div>
        
        {/* Araç çubuğu */}
        <Toolbar />
      </header>

      {/* Ana içerik alanı */}
      <div className="flex-1 flex overflow-hidden">
        {/* Widget paleti - sadece edit modunda görünür */}
        {isEditMode && <WidgetPalette />}
        
        {/* Canvas alanı */}
        <main className="flex-1 relative">
          <Canvas />
        </main>
        
        {/* Properties Panel - edit modunda ve widget seçiliyse görünür */}
        {isEditMode && selectedWidgetId && <PropertiesPanel />}
      </div>

      {/* Alt bilgi */}
      <footer className={`flex-shrink-0 border-t px-6 py-3 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className={`flex items-center justify-between text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          <div>
            Widget Dashboard v1.0.0 - React + TypeScript + Zustand
          </div>
          <div>
            {isEditMode ? (
              <span className="text-blue-600">
                ✏️ Widget'ları düzenleyebilir, ekleyebilir ve silebilirsiniz
              </span>
            ) : (
              <span className="text-green-600">
                👁️ Widget'lar görüntüleme modunda
              </span>
            )}
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}

export default App;
