import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
// marca de versión de los datos: si cambian, cambia su dirección y el navegador no puede mezclar los viejos con el programa nuevo
const v = createHash('md5').update(readFileSync('public/data/ciudad.json')).digest('hex').slice(0, 10)
export default defineConfig({ base: './', define: { __DATOS__: JSON.stringify(v) }, build: { chunkSizeWarningLimit: 900, assetsInlineLimit: 0 } })
