import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/martian-mono/wght.css'
import '@fontsource-variable/manrope/wght.css'
import './styles.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)
