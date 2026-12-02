import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite levanta el sitio en http://localhost:5173 (npm run dev) y lo compila para producción (npm run build).
export default defineConfig({
    plugins: [react()],
    server: { port: 5173 }
});
