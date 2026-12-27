import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib'

  if (isLib) {
    return {
      plugins: [
        vue(),
        dts({
          tsconfigPath: './tsconfig.lib.json',
          entryRoot: 'src',
          outDir: 'dist',
          rollupTypes: true,
          insertTypesEntry: true,
        }),
      ],
      resolve: {
        alias: {
          '@': resolve(__dirname, 'src'),
        },
      },
      build: {
        outDir: 'dist',
        emptyOutDir: true,
        copyPublicDir: false,
        sourcemap: true,
        lib: {
          entry: resolve(__dirname, 'src/index.ts'),
          name: 'TypescriptSeamlessScroll',
          formats: ['es', 'cjs', 'umd'],
          cssFileName: 'style',
          fileName: (format) => {
            if (format === 'es') return 'index.js'
            if (format === 'cjs') return 'index.cjs'
            if (format === 'umd') return 'index.umd.js'
            return `index.${format}.js`
          },
        },
        rollupOptions: {
          external: ['vue'],
          output: {
            exports: 'named',
            globals: {
              vue: 'Vue',
            },
          },
        },
      },
    }
  }

  return {
    base: './',
    plugins: [vue()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    build: {
      outDir: 'dist-demo',
      emptyOutDir: true,
    },
  }
})
