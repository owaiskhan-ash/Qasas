import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/amiri/400.css'
import '@fontsource/amiri/700.css'
import '@fontsource/amiri-quran/400.css'
import '@fontsource-variable/source-serif-4/opsz.css'
import '@fontsource-variable/source-serif-4/opsz-italic.css'
import '@fontsource-variable/nunito-sans'
import '@fontsource-variable/nunito-sans/wght-italic.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import QasasApp from './QasasApp'
import './app/globals.css'
import './app/noir-theme.css'
import './app/glass.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QasasApp />
  </StrictMode>,
)
