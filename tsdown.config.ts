import { defineConfig } from 'tsdown';

export default defineConfig({
  platform: 'neutral',
  target: 'es2025',
  exports: true,
  deps: {
    neverBundle: true,
  },
});
