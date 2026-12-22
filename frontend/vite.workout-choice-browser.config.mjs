import { mergeConfig } from 'vite'
import config from './vite.config.js'

export default mergeConfig(config, {
  build: {
    outDir: process.env.BIOPAD_CHOICE_BUILD,
    copyPublicDir: false,
    rollupOptions: { input: 'workout-choice-check.html' },
  },
})
