import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path";

// M21: a production build without VITE_API_URL used to silently
// point every request at http://127.0.0.1:8000/api (localhost) —
// fail the production build loudly instead. Dev keeps the localhost
// default so `npm run dev` still works with no .env.
if (process.env.NODE_ENV === 'production' && !process.env.VITE_API_URL) {
  throw new Error(
    'Missing VITE_API_URL: set it before building for production, e.g. ' +
    'VITE_API_URL=https://api.example.com/api npm run build ' +
    'or add VITE_API_URL to a .env file (see README.md).'
  );
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"), 
    },
  },
})
