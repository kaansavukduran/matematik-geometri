import '@fontsource/ubuntu-mono/400.css';
import '@fontsource/ubuntu-mono/700.css';
import 'katex/dist/katex.min.css';
import './style.css';
import { start } from './ui/app';

start(document.getElementById('app')!);

// the app works without a network after the first visit
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => undefined));
}
