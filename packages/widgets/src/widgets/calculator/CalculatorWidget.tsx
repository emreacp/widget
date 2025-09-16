import React, { useState, useCallback, useEffect } from 'react';
import { WidgetProps, WidgetManifest } from '@widget-dashboard/core';
import './CalculatorWidget.css';

interface CalculatorConfig {
  numberButtonColor: string;
  operatorButtonColor: string;
  functionButtonColor: string;
  displayColor: string;
  backgroundColor: string;
  textColor: string;
}

const defaultConfig: CalculatorConfig = {
  numberButtonColor: '#333333',
  operatorButtonColor: '#ff9500',
  functionButtonColor: '#a6a6a6',
  displayColor: '#ffffff',
  backgroundColor: '#f0f0f0',
  textColor: '#000000',
};

export const CalculatorWidget: React.FC<WidgetProps> = ({
  config,
}) => {
  const widgetConfig: CalculatorConfig = { ...defaultConfig, ...config };
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const inputNumber = useCallback((num: string) => {
    if (waitingForOperand) {
      setDisplay(num);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  }, [display, waitingForOperand]);

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  }, [display, waitingForOperand]);

  const clear = useCallback(() => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  }, []);

  const performOperation = useCallback((nextOperation: string) => {
    const inputValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operation && nextOperation !== '=') {
      const currentValue = previousValue ?? 0;
      let result = currentValue;

      switch (operation) {
        case '+': result = currentValue + inputValue; break;
        case '-': result = currentValue - inputValue; break;
        case '×': result = currentValue * inputValue; break;
        case '÷': result = inputValue !== 0 ? currentValue / inputValue : 0; break;
        default: break;
      }

      const rounded = Math.round(result * 1_000_000) / 1_000_000;
      setDisplay(String(rounded));
      setPreviousValue(rounded);
    } else if (operation && nextOperation === '=') {
      const currentValue = previousValue ?? 0;
      let result = currentValue;

      switch (operation) {
        case '+': result = currentValue + inputValue; break;
        case '-': result = currentValue - inputValue; break;
        case '×': result = currentValue * inputValue; break;
        case '÷': result = inputValue !== 0 ? currentValue / inputValue : 0; break;
        default: break;
      }

      const rounded = Math.round(result * 1_000_000) / 1_000_000;
      setDisplay(String(rounded));
      setPreviousValue(null);
      setOperation(null);
      setWaitingForOperand(true);
      return;
    }

    setWaitingForOperand(true);
    setOperation(nextOperation === '=' ? operation : nextOperation);
  }, [display, previousValue, operation]);

  const calculate = useCallback(() => {
    performOperation('=');
  }, [performOperation]);

  // Klavye desteği
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key;
      if (/^[0-9]$/.test(k)) { inputNumber(k); return; }
      if (k === '.' || k === ',') { inputDecimal(); return; }
      if (k === '+' || k === '-') { performOperation(k); return; }
      if (k === '*' ) { performOperation('×'); return; }
      if (k === '/' ) { performOperation('÷'); return; }
      if (k === 'Enter' || k === '=') { calculate(); return; }
      if (k === 'Backspace') {
        setDisplay(d => (d.length <= 1 ? '0' : d.slice(0, -1)));
        return;
      }
      if (k === 'Escape') { clear(); return; }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inputNumber, inputDecimal, performOperation, calculate, clear]);

  return (
    <div
      className="calc-widget"
      role="application"
      aria-label="Hesap Makinesi"
      style={{
        // CSS değişkenlerine config bağlama
        // böylece tema panelinden renk değişince tasarım otomatik güncellenir
        // (CSS içinde var(--calc-*) ile kullanılıyor)
        // @ts-expect-error: CSS varları için geniş tip
        '--calc-bg': widgetConfig.backgroundColor,
        '--calc-display-bg': widgetConfig.displayColor,
        '--calc-text': widgetConfig.textColor,
        '--calc-number': widgetConfig.numberButtonColor,
        '--calc-operator': widgetConfig.operatorButtonColor,
        '--calc-function': widgetConfig.functionButtonColor,
      } as React.CSSProperties}
    >
      <div className="calc-display" aria-live="polite">
        <span className="calc-display-text">{display}</span>
      </div>

      <div className="calc-buttons" role="group" aria-label="Tuș Takımı">
        <button onClick={clear} className="calc-btn calc-btn-function" aria-label="Temizle">C</button>
        <button onClick={() => performOperation('÷')} className="calc-btn calc-btn-operator" aria-label="Bölme">÷</button>
        <button onClick={() => performOperation('×')} className="calc-btn calc-btn-operator" aria-label="Çarpma">×</button>
        <button onClick={() => performOperation('-')} className="calc-btn calc-btn-operator" aria-label="Çıkarma">-</button>

        <button onClick={() => inputNumber('7')} className="calc-btn calc-btn-number">7</button>
        <button onClick={() => inputNumber('8')} className="calc-btn calc-btn-number">8</button>
        <button onClick={() => inputNumber('9')} className="calc-btn calc-btn-number">9</button>
        <button onClick={() => performOperation('+')} className="calc-btn calc-btn-operator calc-btn-plus" aria-label="Toplama">+</button>

        <button onClick={() => inputNumber('4')} className="calc-btn calc-btn-number">4</button>
        <button onClick={() => inputNumber('5')} className="calc-btn calc-btn-number">5</button>
        <button onClick={() => inputNumber('6')} className="calc-btn calc-btn-number">6</button>

        <button onClick={() => inputNumber('1')} className="calc-btn calc-btn-number">1</button>
        <button onClick={() => inputNumber('2')} className="calc-btn calc-btn-number">2</button>
        <button onClick={() => inputNumber('3')} className="calc-btn calc-btn-number">3</button>
        <button onClick={calculate} className="calc-btn calc-btn-equals" aria-label="Eşittir">=</button>

        <button onClick={() => inputNumber('0')} className="calc-btn calc-btn-number calc-btn-zero">0</button>
        <button onClick={inputDecimal} className="calc-btn calc-btn-number" aria-label="Ondalık">.</button>
      </div>
    </div>
  );
};

export const calculatorManifest: WidgetManifest = {
  id: 'calculator',
  name: 'Hesap Makinesi',
  description: "Özelleştirilebilir hesap makinesi widget'ı",
  version: '2.0.0',
  author: 'Widget Dashboard',
  icon: 'Calculator',
  defaultSize: { width: 260, height: 340 },
  minSize: { width: 220, height: 300 },
  maxSize: { width: 320, height: 400 },
  resizable: true,
  configSchema: {
    type: 'object',
    properties: {
      numberButtonColor: { type: 'string', title: 'Sayı Butonları Rengi', default: '#333333' },
      operatorButtonColor: { type: 'string', title: 'Operatör Butonları Rengi', default: '#ff9500' },
      functionButtonColor: { type: 'string', title: 'Fonksiyon Butonları Rengi', default: '#a6a6a6' },
      displayColor: { type: 'string', title: 'Ekran Arka Plan Rengi', default: '#ffffff' },
      backgroundColor: { type: 'string', title: 'Widget Arka Plan Rengi', default: '#f0f0f0' },
      textColor: { type: 'string', title: 'Ekran Metin Rengi', default: '#000000' },
    },
  },
};
