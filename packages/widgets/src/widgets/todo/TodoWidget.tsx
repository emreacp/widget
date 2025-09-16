import React, { useState, useCallback } from 'react';
import { CheckSquare, Square, Plus, Trash2 } from 'lucide-react';
import { WidgetProps, WidgetManifest } from '@widget-dashboard/core';
import './TodoWidget.css';

// Todo item tipi
interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

// Todo widget'ının konfigürasyon tipi
interface TodoConfig {
  items: TodoItem[];
  showCompleted: boolean;
  maxItems: number;
}

// Varsayılan konfigürasyon
const defaultConfig: TodoConfig = {
  items: [],
  showCompleted: true,
  maxItems: 10,
};

/**
 * Todo Widget - Görev listesi
 */
export const TodoWidget: React.FC<WidgetProps> = ({
  config,
  onConfigChange,
}) => {
  const widgetConfig: TodoConfig = { ...defaultConfig, ...config };
  const [newTodoText, setNewTodoText] = useState('');

  // Yeni todo ekleme
  const handleAddTodo = useCallback(() => {
    if (newTodoText.trim() === '') return;
    
    const newTodo: TodoItem = {
      id: `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text: newTodoText.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const updatedItems = [...widgetConfig.items, newTodo];
    
    // Maksimum item sayısını kontrol et
    if (updatedItems.length > widgetConfig.maxItems) {
      updatedItems.shift(); // En eski item'ı kaldır
    }

    onConfigChange({
      ...widgetConfig,
      items: updatedItems,
    });
    
    setNewTodoText('');
  }, [newTodoText, widgetConfig, onConfigChange]);

  // Todo tamamlama durumunu değiştir
  const handleToggleTodo = useCallback(
    (id: string) => {
      const updatedItems = widgetConfig.items.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      );

      onConfigChange({
        ...widgetConfig,
        items: updatedItems,
      });
    },
    [widgetConfig, onConfigChange]
  );

  // Todo silme
  const handleDeleteTodo = useCallback(
    (id: string) => {
      const updatedItems = widgetConfig.items.filter(item => item.id !== id);
      
      onConfigChange({
        ...widgetConfig,
        items: updatedItems,
      });
    },
    [widgetConfig, onConfigChange]
  );

  // Tamamlanan todo'ları gösterme/gizleme

  // Enter tuşu ile todo ekleme
  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleAddTodo();
      }
    },
    [handleAddTodo]
  );

  // Görüntülenecek todo'ları filtrele
  const visibleTodos = widgetConfig.items.filter(
    item => widgetConfig.showCompleted || !item.completed
  );

  const completedCount = widgetConfig.items.filter(item => item.completed).length;
  const totalCount = widgetConfig.items.length;

  return (
    <div className="todo-widget">
      {/* Başlık ve istatistikler */}
      <div className="todo-widget__header">
        <h3 className="todo-widget__title">Görevler</h3>
        <div className="todo-widget__stats">
          {completedCount}/{totalCount}
        </div>
      </div>

      {/* Yeni todo ekleme */}
      <div className="todo-widget__add-form">
        <input
          type="text"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Yeni görev ekle..."
          className="todo-widget__input"
        />
        <button
          onClick={handleAddTodo}
          className="todo-widget__add-button"
          title="Görev Ekle"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Todo listesi */}
      <div className="todo-widget__list">
        {visibleTodos.length === 0 ? (
          <div className="todo-widget__empty">
            {widgetConfig.items.length === 0 ? 'Henüz görev yok' : 'Tüm görevler gizlendi'}
          </div>
        ) : (
          visibleTodos.map((todo) => (
            <div
              key={todo.id}
              className="todo-widget__item"
            >
              {/* Tamamlama checkbox'ı */}
              <button
                onClick={() => handleToggleTodo(todo.id)}
                className={`todo-widget__checkbox ${todo.completed ? 'todo-widget__checkbox--completed' : ''}`}
              >
                {todo.completed ? (
                  <CheckSquare className="w-4 h-4" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
              </button>

              {/* Todo metni */}
              <span
                className={`todo-widget__text ${todo.completed ? 'todo-widget__text--completed' : ''}`}
              >
                {todo.text}
              </span>

              {/* Silme butonu */}
              <button
                onClick={() => handleDeleteTodo(todo.id)}
                className="todo-widget__delete-button"
                title="Görevi Sil"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Alt bilgi */}
      {totalCount > 0 && (
        <div className="todo-widget__footer">
          {completedCount > 0 && (
            <span>
              {completedCount} görev tamamlandı
              {totalCount - completedCount > 0 && `, ${totalCount - completedCount} kaldı`}
            </span>
          )}
          {completedCount === 0 && totalCount > 0 && (
            <span>{totalCount} görev bekliyor</span>
          )}
        </div>
      )}
    </div>
  );
};

// Widget manifest'i
export const todoManifest: WidgetManifest = {
  id: 'todo',
  name: 'Görev Listesi',
  description: 'Basit görev yönetimi widget\'ı',
  version: '1.0.0',
  author: 'Widget Dashboard',
  icon: 'CheckSquare',
  defaultSize: { width: 300, height: 400 },
  minSize: { width: 250, height: 200 },
  maxSize: { width: 500, height: 600 },
  resizable: true,
  configSchema: {
    type: 'object',
    properties: {
      items: {
        type: 'array',
        title: 'Görev Listesi',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            text: { type: 'string' },
            completed: { type: 'boolean' },
            createdAt: { type: 'string' },
          },
        },
      },
      showCompleted: {
        type: 'boolean',
        title: 'Tamamlanan Görevleri Göster',
        default: true,
      },
      maxItems: {
        type: 'number',
        title: 'Maksimum Görev Sayısı',
        minimum: 5,
        maximum: 50,
        default: 10,
      },
    },
  },
};
