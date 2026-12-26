import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// A relative base lets the same build work under any GitHub Pages path,
// so renaming the repository does not break the site.
export default defineConfig({ base: './', plugins: [react()] });
