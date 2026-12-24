import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './styles/base.css'
import './styles/sections.css'
import './styles/demos.css'
import './styles/motion.css'
import './styles/studio.css'

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
