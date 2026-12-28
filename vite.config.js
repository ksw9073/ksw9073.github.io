import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 배포 경로: GitHub Pages는 저장소 이름 '/web/', Vercel 미리보기(VERCEL 환경변수)는 '/'
export default defineConfig({
  base: process.env.VERCEL ? '/' : '/web/',
  plugins: [react()],
})
