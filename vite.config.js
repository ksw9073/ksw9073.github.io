import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 배포 경로: 사용자 사이트(ksw9073.github.io)라 GitHub Pages·Vercel 미리보기 모두 '/'
export default defineConfig({
  base: '/',
  plugins: [react()],
})
