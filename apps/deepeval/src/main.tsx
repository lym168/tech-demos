/**
 * [INPUT]: 依赖 React 的 createRoot，以及 App 与 index.css
 * [OUTPUT]: 把单屏挂到 #root
 * [POS]: 浏览器入口。不含业务。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
