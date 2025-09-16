# 🎨 Widget Dashboard - Professional Widget System

Sürüklenebilir, boyutlandırılabilir ve tamamen özelleştirilebilir widget sistemi. React + TypeScript + Zustand ile geliştirilmiş profesyonel monorepo mimarisi.

## ✨ Özellikler

### 🎯 Core Özellikler
- **Sürükle & Bırak**: `react-rnd` ile tam widget kontrolü
- **Kalıcı Depolama**: `zustand` + `localStorage` ile otomatik kaydetme
- **Kişisel Varsayılanlar**: Widget-türü bazında kullanıcı profilleri
- **Export/Import**: JSON formatında tam konfigürasyon paylaşımı
- **CDN Yayın**: Varsayılanları CDN'e yayınlayıp tüketicilerle paylaşma
- **Override Sistemi**: Consumer > CDN > Manifest öncelik sırası

### 🏗️ Mimari Özellikler
- **Monorepo**: npm workspaces ile organize edilmiş
- **TypeScript**: Tam tip güvenliği
- **Modüler**: Bağımsız paketler halinde
- **Scalable**: Yeni widget'lar kolayca eklenebilir
- **Professional**: Production-ready kod kalitesi

### 🎨 UI/UX Özellikler
- **Modern Tasarım**: TailwindCSS ile şık arayüz
- **Responsive**: Tüm ekran boyutlarında çalışır
- **Properties Panel**: Seçili widget'ları düzenleme
- **Varsayılanım Badge**: Özelleştirilmiş widget'ları gösterme
- **Toast Bildirimler**: Kullanıcı geri bildirimleri

## 🏢 Proje Yapısı

```
widget-dashboard/
├── apps/
│   ├── dashboard/          # Ana dashboard uygulaması (port 3000/3001)
│   ├── widget-cdn/         # CDN widget galeri (port 3002)
│   └── consumer-demo/      # Tüketici örneği (port 3003)
├── packages/
│   ├── core/              # State yönetimi, tipler, utilities
│   ├── widgets/           # Widget koleksiyonu + WidgetContainer
│   └── cdn/               # CDN yayın sistemi
└── README.md
```

## 🚀 Hızlı Başlangıç

### 1. Kurulum
```bash
# Bağımlılıkları yükle
npm install

# Paketleri build et
npm run build
```

### 2. Geliştirme Sunucularını Başlat
```bash
# Dashboard (Ana uygulama)
npm run dev          # http://localhost:3000 veya 3001

# Widget CDN Galeri
npm run dev:cdn      # http://localhost:3002

# Consumer Demo
npm run dev:consumer # http://localhost:3003
```

## 🎯 Kullanım Senaryoları

### 📊 Senaryo 1: Kişisel Varsayılanlar
1. **Dashboard'da** bir widget ekleyin (örn: Clock)
2. **Properties Panel'den** ayarlarını değiştirin (tema, format, boyut)
3. **"Varsayılan Olarak Kaydet"** butonuna tıklayın
4. Widget'ı silin ve **tekrar ekleyin** → Ayarlarınız korunmuş! ⭐

### 🌐 Senaryo 2: CDN Yayın
1. **Dashboard'da** widget'larınızı özelleştirin
2. **"Yayınla (CDN)"** butonuna tıklayın
3. **Widget CDN** sayfasında güncellenmiş varsayılanları görün
4. **Consumer Demo**'da CDN'den çekilen ayarları test edin

### 📦 Senaryo 3: Export/Import
1. **Dashboard'da** güzel bir düzen oluşturun
2. **"Dışa Aktar"** ile JSON dosyasını indirin
3. **"Temizle"** ile dashboard'ı temizleyin
4. **"İçe Aktar"** ile düzeni geri yükleyin → Her şey aynı! 🎉

### 🔧 Senaryo 4: Tüketici Entegrasyonu
```jsx
// Consumer uygulamanızda
import { loadCdnDefaults, resolveWidgetConfig } from '@widget-dashboard/cdn';
import { ClockWidget } from '@widget-dashboard/widgets';

// CDN'den defaults çek
const cdnDefaults = await loadCdnDefaults();

// Kendi props'larınızla override edin
const config = resolveWidgetConfig({
  widgetType: 'clock',
  manifestDefault: manifest.config,
  cdnDefaults,
  consumerProps: { theme: 'light', format: '12h' } // Sizin ayarlarınız baskın
});

// Render edin
<ClockWidget {...config.resolved} />
```

## 🎨 Widget Geliştirme

### Yeni Widget Ekleme
1. `packages/widgets/src/widgets/YourWidget.tsx` oluşturun
2. Manifest tanımlayın
3. `packages/widgets/src/index.ts`'e ekleyin
4. Dashboard'da kullanıma hazır!

### Widget Yapısı
```tsx
export const YourWidget: React.FC<WidgetProps> = ({ 
  id, 
  config, 
  onConfigChange, 
  isEditMode 
}) => {
  // Widget mantığınız
  return <div>Your Widget</div>;
};

export const yourWidgetManifest: WidgetManifest = {
  id: 'your-widget',
  name: 'Your Widget',
  description: 'Widget açıklaması',
  version: '1.0.0',
  author: 'Sizin Adınız',
  icon: 'YourIcon',
  defaultSize: { width: 300, height: 200 },
  minSize: { width: 200, height: 150 },
  resizable: true,
  configSchema: {
    theme: { type: 'string', default: 'light' },
    // Diğer ayarlar...
  },
};
```

## 🔧 CDN Sistemi

### CDN Build & Publish
```bash
# Defaults build et
npm run cdn:build

# CDN'e yayınla (environment variables gerekli)
npm run cdn:publish
```

### Environment Variables (.env)
```bash
CDN_PUT_URL=https://your-cdn.com/api/upload
CDN_TOKEN=your-secret-token
```

### CDN API Kullanımı
```jsx
import { loadCdnDefaults, resolveWidgetConfig } from '@widget-dashboard/cdn';

// CDN'den yükle
const cdnDefaults = await loadCdnDefaults({ 
  rev: 'specific-revision' // Opsiyonel
});

// Widget config çözümle
const resolved = resolveWidgetConfig({
  widgetType: 'clock',
  manifestDefault: { theme: 'light' },
  cdnDefaults,
  consumerProps: { theme: 'dark' } // Bu baskın olur
});
```

## 📱 Uygulama Portları

| Uygulama | Port | Açıklama |
|----------|------|----------|
| **Dashboard** | 3000/3001 | Ana widget düzenleme uygulaması |
| **Widget CDN** | 3002 | Herkese açık widget galeri |
| **Consumer Demo** | 3003 | Tüketici entegrasyonu örneği |

## 🎯 Kabul Kriterleri (Tamamlandı ✅)

### ✅ Kişisel Varsayılanlar
- Widget'ı silip tekrar eklediğimde **en son kaydettiğim** ayarlar **otomatik** gelir
- **"Fabrikaya Sıfırla"** butonu çalışır
- **"Varsayılanım"** badge'leri görünür

### ✅ Export/Import
- **Dışa aktar** tüm `userDefaults` + `layout`'ı taşır
- **İçe aktar** JSON'u tam olarak geri yükler
- **Merge** stratejisi: import baskın

### ✅ CDN Yayın
- **"Yayınla"** sonrası CDN'den çeken demo yeni **varsayılanları** gösterir
- **Revision** sistemi çalışır
- **Cache-busting** desteklenir

### ✅ Consumer Override
- Tüketici kendi kodunda geçerse, **kendi props'u** CDN varsayılanını override eder
- **Öncelik sırası**: Consumer > CDN > Manifest

### ✅ UI/UX
- **Properties Panel** widget seçilince açılır
- **Toast bildirimler** çalışır
- **"Varsayılanım" badge'leri** görünür
- **CDN publish** butonu duruma göre değişir

## 🛠️ Teknolojiler

- **React 18** - UI framework
- **TypeScript** - Tip güvenliği
- **Zustand** - State yönetimi
- **TailwindCSS** - Styling
- **Vite** - Build tool
- **tsup** - Package bundling
- **react-rnd** - Sürükle & boyutlandır
- **lucide-react** - İkonlar

## 🔮 Gelecek Özellikler

- [ ] **Real-time CDN**: WebSocket ile canlı güncelleme
- [ ] **Widget Store**: Topluluk widget'ları
- [ ] **Themes**: Dashboard temaları
- [ ] **Analytics**: Widget kullanım istatistikleri
- [ ] **Permissions**: Widget erişim kontrolü

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın



## 🎉 Özetle

Bu proje **profesyonel seviyede** bir widget sistemi sunar:

- 🏗️ **Modüler mimari** ile kolay geliştirme
- 🎨 **Modern UI/UX** ile kullanıcı dostu
- 🌐 **CDN sistemi** ile ölçeklenebilir
- 🔧 **Override sistemi** ile esnek
- 📦 **Export/Import** ile taşınabilir
- ⭐ **Kişisel varsayılanlar** ile akıllı

**Hemen deneyin ve kendi widget'larınızı oluşturun!** 🚀