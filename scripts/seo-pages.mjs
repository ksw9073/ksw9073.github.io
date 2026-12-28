// 링크 미리보기용 주소별 HTML 생성(vite build 뒤). 미리보기 수집기는 JS를 실행하지 않아
// dist/index.html을 주소마다 복사하며 head의 제목·설명·주소만 바꿈(문구는 src/data/seo.js)
// noindex라 sitemap.xml은 만들지 않음
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { detailSeo, pageSeo, siteUrl } from '../src/data/seo.js'
import { getProjects } from '../src/data/projects.js'

// 주소(basename 뒤)별 제목·설명. 상세는 projects.js의 slug로
const pages = [
  { path: '/', ...pageSeo.home },
  { path: '/projects', ...pageSeo.projects },
  ...getProjects().map((p) => ({ path: `/projects/${p.slug}`, ...detailSeo(p) })),
  { path: '/profile', ...pageSeo.profile },
]

// HTML 특수문자 이스케이프
const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// 홈은 /, 나머지는 끝 / 없음(Seo canonical과 같게)
const fullUrl = (path) => (path === '/' ? `${siteUrl}/` : siteUrl + path)

// 바꿀 태그. 하나라도 못 찾으면 빌드 중단(홈 값이 조용히 남지 않게)
function replaceHead(html, page) {
  const url = escape(fullUrl(page.path))
  const title = escape(page.title)
  const desc = escape(page.description)
  const rules = [
    [/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`],
    [/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${desc}" />`],
    [/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`],
    [/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`],
    [/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${desc}" />`],
    [/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`],
  ]
  for (const [pattern, tag] of rules) {
    if (!pattern.test(html)) throw new Error(`dist/index.html에서 태그를 찾지 못했습니다: ${pattern}`)
    html = html.replace(pattern, tag)
  }
  return html
}

const template = readFileSync('dist/index.html', 'utf8')

// /projects/finber → dist/projects/finber.html
// Pages는 끝 / 없는 주소를 같은 이름 .html로 응답(폴더/index.html이면 / 붙은 주소로 넘김)
for (const page of pages) {
  const file = page.path === '/' ? 'dist/index.html' : `dist${page.path}.html`
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, replaceHead(template, page))
}
console.log(`주소별 HTML ${pages.length}개 생성`)
