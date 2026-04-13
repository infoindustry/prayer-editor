import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// ── Storage polyfill ──────────────────────────────────────────────────
// В claude.ai используется window.storage API.
// Локально заменяем его на localStorage.
if (!window.storage) {
  window.storage = {
    async get(key) {
      try {
        const value = localStorage.getItem(`pb_${key}`);
        if (value === null) throw new Error('Not found');
        return { key, value, shared: false };
      } catch (e) {
        throw e;
      }
    },
    async set(key, value) {
      try {
        localStorage.setItem(`pb_${key}`, value);
        return { key, value, shared: false };
      } catch (e) {
        return null;
      }
    },
    async delete(key) {
      try {
        localStorage.removeItem(`pb_${key}`);
        return { key, deleted: true, shared: false };
      } catch (e) {
        return null;
      }
    },
    async list(prefix = '') {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith(`pb_${prefix}`)) {
          keys.push(k.replace('pb_', ''));
        }
      }
      return { keys, prefix, shared: false };
    }
  };
}

// ── Global styles ─────────────────────────────────────────────────────
const style = document.createElement('style');
style.textContent = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { overflow: hidden; }
  textarea:focus, input:focus { border-color: #D4A373 !important; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #d9d0c4; border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: #c4b5a5; }
`;
document.head.appendChild(style);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
