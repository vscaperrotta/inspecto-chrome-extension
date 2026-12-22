import { createRoot } from 'react-dom/client';
import App from './App';

function initApp() {
  if (globalThis.__inspectoMounted) return;

  // An extension reload leaves the old, disconnected overlay in existing tabs.
  document.getElementById('css-inspector-content-script')?.remove();

  const container = document.createElement('div');
  container.id = 'css-inspector-content-script';

  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(<App />);
  globalThis.__inspectoMounted = true;
}

(() => {
  initApp();
})();
