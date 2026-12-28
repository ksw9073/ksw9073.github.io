// Pages엔 서버 라우팅이 없어, 404.html을 index.html과 같게 두어 깊은 주소에서도 앱이 열리게 함
import { copyFileSync } from 'node:fs'

copyFileSync('dist/index.html', 'dist/404.html')
console.log('dist/404.html 생성')
