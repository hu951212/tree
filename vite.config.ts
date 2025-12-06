import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Cloudflare and other static hosts handle this gracefully now
  define: {
    'process.env': {} 
  }
});