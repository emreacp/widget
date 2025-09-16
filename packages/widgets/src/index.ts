// Widget Container
export { WidgetContainer } from './components/WidgetContainer';

// Widget'lar ve manifest'ler - Yeni dosya yapısı
export * from './widgets/notepad';
export * from './widgets/clock';
export * from './widgets/todo';
export * from './widgets/weather';
export * from './widgets/calculator';
export { CalendarWidget, calendarManifest } from './widgets/CalendarWidget';

// Import widget'ları registry için - Yeni dosya yapısı
import { NotepadWidget, notepadManifest } from './widgets/notepad';
import { ClockWidget, clockManifest } from './widgets/clock';
import { TodoWidget, todoManifest } from './widgets/todo';
import { WeatherWidget, weatherManifest } from './widgets/weather';
import { CalculatorWidget, calculatorManifest } from './widgets/calculator';
import { CalendarWidget, calendarManifest } from './widgets/CalendarWidget';

// Widget registry - tüm widget'lar ve manifest'ler
export const widgetRegistry = {
  notepad: {
    component: NotepadWidget,
    manifest: notepadManifest,
  },
  clock: {
    component: ClockWidget,
    manifest: clockManifest,
  },
  todo: {
    component: TodoWidget,
    manifest: todoManifest,
  },
  calendar: {
    component: CalendarWidget,
    manifest: calendarManifest,
  },
  weather: {
    component: WeatherWidget,
    manifest: weatherManifest,
  },
  calculator: {
    component: CalculatorWidget,
    manifest: calculatorManifest,
  },
};

// Widget tiplerini export et
export type WidgetType = keyof typeof widgetRegistry;

// Tüm widget manifest'lerini al
export const getAllWidgetManifests = () => {
  return Object.values(widgetRegistry).map(widget => widget.manifest);
};

// Widget component'ını manifest ID'sine göre al
export const getWidgetComponent = (type: string) => {
  return widgetRegistry[type as WidgetType]?.component;
};

// Widget manifest'ini ID'sine göre al
export const getWidgetManifest = (type: string) => {
  return widgetRegistry[type as WidgetType]?.manifest;
};
