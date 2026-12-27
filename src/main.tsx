import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/500.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/montserrat/700.css'
import './index.css'
import { captureInitialContent } from './lib/prerender'

const root = document.getElementById("root");
if (root) {
  // La page arrive déjà remplie : on garde son contenu pour l'afficher pendant le chargement.
  captureInitialContent(root);
  createRoot(root).render(<App />);
}
