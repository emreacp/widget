import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: false, // DTS devre dışı - tsconfig ile halledilecek
  splitting: false,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom', 'react-rnd'],
});
