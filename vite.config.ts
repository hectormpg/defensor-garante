import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? './',
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.{ts,tsx}', 'src/features/casebank/**/*.test.{ts,tsx}', 'src/features/mesa1/**/*.test.{ts,tsx}', 'src/features/mesa2/**/*.test.{ts,tsx}', 'src/features/mesa3/**/*.test.{ts,tsx}', 'src/features/shared/**/*.test.{ts,tsx}', 'src/features/testado/**/*.test.{ts,tsx}', 'src/features/training/**/*.test.{ts,tsx}'],
  },
});
