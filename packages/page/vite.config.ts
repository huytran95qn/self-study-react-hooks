import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
    plugins: [
        react()
    ],
    resolve: {
        alias: {
            '@StateLifecycle': path.resolve(__dirname, "../state-lifecycle/src"),
        }
    }
})
