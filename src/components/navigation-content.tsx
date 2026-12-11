'use client'

import { useState, useMemo } from 'react'
import type { NavigationData, NavigationItem, NavigationSubItem } from '@/types/navigation'
import type { SiteConfig } from '@/types/site'
import { NavigationCard } from '@/components/navigation-card'
import { Sidebar } from '@/components/sidebar'
import { SearchBar } from '@/components/search-bar'
import { ModeToggle } from '@/components/mode-toggle'
import { Footer } from '@/components/footer'
import { Github, HelpCircle, Puzzle, MonitorPlay, Send } from 'lucide-react'
import { Button } from "@/registry/new-york/ui/button"
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Menu } from 'lucide-react'

interface NavigationContentProps {
  navigationData: NavigationData
  siteData: SiteConfig
}

// 展示层文案（研究稿风格）：英文副标 + 右侧说明。
// 仅用于一级标题排版，不写回 navigation.json，不改数据层、不影响其它页面。
const SECTION_META: Record<string, { en: string; note: string }> = {
  g1: { en: 'Featured Picks', note: '编辑精选，常用入口' },
  g2: { en: 'Artificial Intelligence', note: '模型、助手与 AI 工作流' },
  g3: { en: 'Navigation & Search', note: '快速抵达常用站点' },
  g4: { en: 'Media & Reading', note: '影视、阅读与声音' },
  g5: { en: 'Games', note: '游戏与互动娱乐' },
  g6: { en: 'Software', note: '桌面与效率软件' },
  g7: { en: 'Utilities', note: '在线工具与效率' },
  g8: { en: 'Cloud Drives', note: '网盘与资源聚合' },
  g9: { en: 'Mail & Messaging', note: '邮箱与短信服务' },
  g10: { en: 'Development', note: '从灵感到部署上线' },
  g11: { en: 'Design & Work', note: '设计与办公协作' },
  g12: { en: 'Public Services', note: '查询与生活服务' },
}

// Hero 快捷入口（展示层）：以现网「常用推荐」的真实顺序为准，
// 去掉「邮箱短信」「聚合网盘搜索」，在智能AI后面补「Agent Skills」，固定 8 位
// （桌面单行、手机端 4+4）。锚点均取自现网真实子分类 id，不改数据层。
const HERO_SHORTCUTS: { label: string; href: string; external?: boolean }[] = [
  { label: '安杰主页', href: 'https://l1n2.com/', external: true },
  { label: '智能AI', href: '#64' },
  { label: 'Agent Skills', href: '#agent_skills' },
  { label: '影视阅读', href: '#4' },
  { label: '传送文件', href: '#25' },
  { label: '办公设计', href: '#39' },
  { label: 'PDF编辑', href: '#24' },
  { label: '天气预报', href: 'https://weather.cma.cn/', external: true },
]

// 「常用推荐」整块是否仍单独成区：默认 false（其入口已由上方 8 个胶囊承载）
const SHOW_FAVORITES_SECTION = false

export function NavigationContent({ navigationData, siteData }: NavigationContentProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  // 桌面端侧栏折叠（纯展示状态：折叠后内容区自动占满，不改变任何数据/搜索/跳转逻辑）
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // 修复类型检查和搜索逻辑
  const searchResults = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) return []

    const results: Array<{
      category: NavigationItem
      items: (NavigationItem | NavigationSubItem)[]
      subCategories: Array<{
        title: string
        items: (NavigationItem | NavigationSubItem)[]
      }>
    }> = []

    navigationData.navigationItems.forEach(category => {
      // 搜索主分类下的项目（只搜索启用的）
      const items = (category.items || []).filter(item => {
        if (item.enabled === false) return false
        const titleMatch = item.title.toLowerCase().includes(query)
        const descMatch = item.description?.toLowerCase().includes(query)
        return titleMatch || descMatch
      })

      // 搜索子分类下的项目（只搜索启用的）
      const subResults: Array<{
        title: string
        items: (NavigationItem | NavigationSubItem)[]
      }> = []

      if (category.subCategories) {
        category.subCategories.forEach(sub => {
          if (sub.enabled === false) return
          const subItems = (sub.items || []).filter(item => {
            if (item.enabled === false) return false
            const titleMatch = item.title.toLowerCase().includes(query)
            const descMatch = item.description?.toLowerCase().includes(query)
            return titleMatch || descMatch
          })

          if (subItems.length > 0) {
            subResults.push({
              title: sub.title,
              items: subItems
            })
          }
        })
      }

      // 只有当主分类或子分类有匹配结果时才添加到结果中
      if (items.length > 0 || subResults.length > 0) {
        results.push({
          category,
          items,
          subCategories: subResults
        })
      }
    })

    // 调试信息
    if (query && results.length > 0) {
      console.log('搜索结果:', {
        query,
        totalResults: results.length,
        results: results.map(r => ({
          category: r.category.title,
          mainItems: r.items.length,
          subCategories: r.subCategories.map(s => ({
            title: s.title,
            items: s.items.length
          }))
        }))
      })
    }

    return results
  }, [navigationData, searchQuery])

  // Hero 统计：跟随数据层实时计算，避免站点增删后数字过期
  const stats = useMemo(() => {
    const cats = navigationData.navigationItems
    const sites = cats.reduce(
      (n, c) =>
        n +
        (c.items?.length ?? 0) +
        (c.subCategories?.reduce((m, s) => m + (s.items?.length ?? 0), 0) ?? 0),
      0
    )
    const subs = cats.reduce((n, c) => n + (c.subCategories?.length ?? 0), 0)
    return { sites, cats: cats.length, subs }
  }, [navigationData])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  return (
    <div className="home-shell flex flex-col sm:flex-row min-h-screen">
      <div className={cn("home-sidebar-slot hidden sm:block", isSidebarCollapsed && "is-collapsed")}>
        <Sidebar
          navigationData={navigationData}
          siteInfo={siteData}
          className="sticky top-0 h-screen"
          collapsed={isSidebarCollapsed}
          decorated
        />
      </div>

      <div className={cn(
        "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm transition-all sm:hidden overflow-hidden",
        isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      )}>
        <div className={cn(
          "fixed inset-y-0 right-0 sm:left-0 w-3/4 max-w-xs bg-background shadow-lg transform transition-transform duration-200 ease-in-out",
          isSidebarOpen ? "translate-x-0" : "translate-x-full sm:-translate-x-full"
        )}>
          <Sidebar
            navigationData={navigationData}
            siteInfo={siteData}
            onClose={() => setIsSidebarOpen(false)}
            decorated
          />
        </div>
      </div>

      <main className="flex-1">
        <div className="home-topbar sticky top-0 bg-background/90 backdrop-blur-sm z-30 px-3 sm:px-6 py-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {/* 折叠 / 展开左侧分类栏（桌面端，研究稿左上角同款按钮） */}
            <Button
              variant="ghost"
              size="icon"
              className="top-menu-btn hidden sm:inline-flex"
              onClick={() => setIsSidebarCollapsed(v => !v)}
              aria-label={isSidebarCollapsed ? '展开分类栏' : '收起分类栏'}
              aria-expanded={!isSidebarCollapsed}
              title={isSidebarCollapsed ? '展开分类栏' : '收起分类栏'}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="nav-search flex-1 min-w-[160px]">
              <SearchBar
                navigationData={navigationData}
                onSearch={handleSearch}
                searchResults={searchResults}
                searchQuery={searchQuery}
                siteConfig={siteData}
              />
            </div>
            <div className="ml-auto flex flex-wrap items-center justify-end gap-1">
              <Link
                href="/submit"
                aria-label="投稿网站"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="top-submit-btn px-2 sm:px-3 gap-1.5"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden lg:inline text-xs">投稿站点</span>
                </Button>
              </Link>
              <Link
                href="/videos"
                aria-label="Video Navigation"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="top-tool-btn"
                >
                  <MonitorPlay className="h-5 w-5" />
                </Button>
              </Link>
              <ModeToggle />
              <Link
                href="https://github.com/aunger01/navsphere"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="访问 GitHub 仓库"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="top-tool-btn"
                >
                  <Github className="h-5 w-5" />
                </Button>
              </Link>
              <Link
                href="https://github.com/tianyaxiang/navsphere-extension"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="下载浏览器插件"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="top-tool-btn"
                >
                  <Puzzle className="h-5 w-5" />
                </Button>
              </Link>
              <Link
                href="https://mp.weixin.qq.com/s/XBeedyqHGJtaAa_v9EXz4A"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="查看帮助文档"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="top-tool-btn"
                >
                  <HelpCircle className="h-5 w-5" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        <div className="main-content px-3 sm:px-6 py-3 sm:py-6">
          <div className="space-y-[42px]">
            {/* 品牌首屏 Hero */}
            <section className="hero">
              <div>
                <div className="hero-eyebrow">Curated by Aunger / 2026</div>
                <h1 className="hero-title">把好用的，<br />留在<span>手边</span>。</h1>
                <p className="hero-copy">安杰的私人好站集合。AI、开发、设计、效率与资源，人工筛选、持续维护，让每一次出发都少绕一点路。</p>
                <div className="hero-chips">
                  {HERO_SHORTCUTS.map((s) =>
                    s.external ? (
                      <a
                        key={s.label}
                        className="hero-chip"
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {s.label}
                      </a>
                    ) : (
                      <a key={s.label} className="hero-chip" href={s.href}>
                        {s.label}
                      </a>
                    )
                  )}
                </div>
              </div>
              <div className="hero-stats">
                <div className="stat accent"><b>{stats.sites}</b><span>精选站点</span></div>
                <div className="stat"><b>{stats.cats}</b><span>主题分类</span></div>
                <div className="stat"><b>{stats.subs}</b><span>二级分组</span></div>
                <div className="stat"><b>01</b><span>持续更新</span></div>
              </div>
            </section>

            {/* 本周精选 Featured（研究稿占位，日后可调整名单） */}
            <section className="section" id="featured">
              <div className="section-head">
                <div>
                  <div className="section-kicker">Editor's picks</div>
                  <h2 className="section-title">本周精选 <small className="section-count">04</small></h2>
                </div>
                <div className="section-note">少而精，先看这几个</div>
              </div>
              <div className="featured">
                <a className="feature-card" href="https://dustinbrett.com" target="_blank" rel="noopener noreferrer">
                  <div className="feature-top"><span className="feature-tag">SIM / 01</span><span className="feature-icon">D</span></div>
                  <div><h3>DaedalOS</h3><p>浏览器里开一台完整的电脑。</p></div>
                  <span className="feature-ext" aria-hidden="true">↗</span>
                </a>
                <a className="feature-card" href="https://wasmdroid.dev" target="_blank" rel="noopener noreferrer">
                  <div className="feature-top"><span className="feature-tag">SIM / 02</span><span className="feature-icon">W</span></div>
                  <div><h3>wasmdroid</h3><p>把 Android 17 装进浏览器。</p></div>
                  <span className="feature-ext" aria-hidden="true">↗</span>
                </a>
                <a className="feature-card" data-tone="violet" href="https://shadiao.pro" target="_blank" rel="noopener noreferrer">
                  <div className="feature-top"><span className="feature-tag">FUN / 03</span><span className="feature-icon">S</span></div>
                  <div><h3>沙雕APP</h3><p>彩虹屁、毒鸡汤一键生成。</p></div>
                  <span className="feature-ext" aria-hidden="true">↗</span>
                </a>
                <a className="feature-card" data-tone="orange" href="https://fuun.fun" target="_blank" rel="noopener noreferrer">
                  <div className="feature-top"><span className="feature-tag">FUN / 04</span><span className="feature-icon">F</span></div>
                  <div><h3>奇趣网站收藏家</h3><p>专收奇趣小众网站，一逛出不来。</p></div>
                  <span className="feature-ext" aria-hidden="true">↗</span>
                </a>
              </div>
            </section>

            {(SHOW_FAVORITES_SECTION
              ? navigationData.navigationItems
              : navigationData.navigationItems.filter((c) => c.id !== 'g1')
            ).map((category, index) => (
              <section key={category.id} id={category.id} className="scroll-m-16">
                <div className="space-y-4">
                  <div className="section-head">
                    <div>
                      <div className="section-kicker">{String(index + 1).padStart(2, '0')} / {SECTION_META[category.id]?.en ?? 'Collection'}</div>
                      <h2 className="section-title">{category.title} <small className="section-count">{(category.items?.length ?? 0) + (category.subCategories?.reduce((sum, sub) => sum + (sub.items?.length ?? 0), 0) ?? 0)}</small></h2>
                    </div>
                    <div className="section-note">{SECTION_META[category.id]?.note ?? ''}</div>
                  </div>

                  {/* 一级分类下直接挂载的站点 */}
                  {category.items && category.items.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {category.items.map((item) => (
                        <NavigationCard key={item.id} item={item} siteConfig={siteData} />
                      ))}
                    </div>
                  )}

                  {/* 二级分类及其站点 */}
                  {category.subCategories && category.subCategories.length > 0 &&
                    category.subCategories.map((subCategory) => (
                      <div key={subCategory.id} id={subCategory.id} className="space-y-3">
                        <h3 className="subhead">
                          {subCategory.title}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {(subCategory.items || []).map((item) => (
                            <NavigationCard key={item.id} item={item} siteConfig={siteData} />
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </section>
            ))}
          </div>
        </div>
        {/* 页脚 */}
        <Footer siteInfo={siteData} />
      </main>
    </div>
  )
}
