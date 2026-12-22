import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' + адреса через # : сборку можно положить в любую папку любого статического хостинга
export default defineConfig({ base: './', plugins: [react()] })
