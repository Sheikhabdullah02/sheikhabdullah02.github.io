import { createRoot, hydrateRoot } from 'react-dom/client'
import './fonts.css'
import '@fontsource/imperial-script/latin-400.css'
import './styles.css'
import { App } from './App'

// The build writes the page's text into index.html. In development it is empty.
const root = document.getElementById('root')!
if (root.firstElementChild) hydrateRoot(root, <App />)
else createRoot(root).render(<App />)
