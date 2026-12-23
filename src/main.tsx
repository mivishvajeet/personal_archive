/*
 * Hello curious human inspecting DevTools -> Sources.
 *
 * Yes, you found the front door. No tracking SDKs, no cookie banners,
 * no growth-hacking popups — just React, TypeScript, canvas physics,
 * and a stubborn insistence on keeping things simple.
 *
 * Say hi sometime: mivishvajeet@gmail.com
 */
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
