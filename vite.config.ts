import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

function rewriteReactDiagnosticUrl(): Plugin {
  return {
    name: 'rewrite-react-diagnostic-url',
    apply: 'build',
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type === 'chunk') {
          output.code = output.code.replaceAll(
            'https://reactjs.org/docs/error-decoder.html?invariant=',
            'https://react.dev/errors/?invariant=',
          );
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), rewriteReactDiagnosticUrl()],
  build: {
    outDir: 'dist/client',
    emptyOutDir: true,
  },
});
