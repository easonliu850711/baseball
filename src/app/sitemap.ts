import { MetadataRoute } from 'next'

const SITE_URL = 'https://baseball.studio-imori.com'

// 公開靜態路由（球員詳細頁為動態路由，後續再依資料加入）
const STATIC_ROUTES: Array<{
  path: string
  priority: number
  changeFrequency: 'daily' | 'weekly'
}> = [
  { path: '', priority: 1.0, changeFrequency: 'daily' },
  { path: '/standings', priority: 0.9, changeFrequency: 'daily' },
  { path: '/games', priority: 0.9, changeFrequency: 'daily' },
  { path: '/players', priority: 0.8, changeFrequency: 'weekly' },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}
