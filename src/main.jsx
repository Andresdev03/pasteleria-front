import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css'; // primero Bootstrap (grilla y utilidades responsivas)...
import './styles.css';                         // ...y después nuestros estilos, para que la identidad visual se mantenga.
import App from './App';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </StrictMode>
);
