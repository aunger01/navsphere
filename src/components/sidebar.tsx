'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { Button } from '@/registry/new-york/ui/button'
import { ScrollArea } from '@/registry/new-york/ui/scroll-area'
import type { NavigationData } from '@/types/navigation'
import type { SiteConfig } from '@/types/site'
import * as LucideIcons from 'lucide-react'
import { ChevronDown, ChevronRight, X } from 'lucide-react'

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  navigationData: NavigationData
  siteInfo: SiteConfig
  onClose?: () => void
  /** 桌面端折叠为图标轨（仅改展示，不影响跳转/展开等原有交互） */
  collapsed?: boolean
  /**
   * 首页「情报台」装饰层：编号 / 计数 / 底部署名 / 双 logo / 折叠图标轨。
   * 默认 false —— /videos 等其它页面复用本组件时保持原有外观与行为。
   */
  decorated?: boolean
}

export function Sidebar({ className, navigationData, siteInfo, onClose, collapsed = false, decorated = false }: SidebarProps) {
  const pathname = usePathname()

  // 当前高亮分类：滚动时由 IntersectionObserver 驱动（仅展示态，不改任何交互/数据）
  const [activeId, setActiveId] = useState<string>(navigationData.navigationItems[0]?.id ?? '')

  useEffect(() => {
    if (!decorated) return
    const sections = navigationData.navigationItems
      .map(c => document.getElementById(c.id))
      .filter((el): el is HTMLElement => !!el)
    if (sections.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        // 取当前最靠近视口顶部、且正在视口内的分类作为高亮项
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-72px 0px -65% 0px', threshold: 0 }
    )
    sections.forEach(s => observer.observe(s))
    return () => observer.disconnect()
  }, [navigationData.navigationItems, decorated])

  // 当前分类计数 helper：一级 items + 所有子分类 items（与 Hero/分类标题口径一致）
  const countOf = (category: NavigationData['navigationItems'][number]) =>
    (category.items?.length ?? 0) +
    (category.subCategories?.reduce((sum, sub) => sum + (sub.items?.length ?? 0), 0) ?? 0)

  const totalCount = navigationData.navigationItems.reduce((sum, c) => sum + countOf(c), 0)

  // 「常用推荐」入口已迁到 Hero 快捷胶囊，侧栏不再单列（避免点了没有对应区块）
  const visibleCategories = navigationData.navigationItems.filter((c) => c.id !== 'g1')
  // 非首页（如 /videos）保持原有分类全量与顺序
  const shownCategories = decorated ? visibleCategories : navigationData.navigationItems

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
      onClose?.()
    }
  }

  const handleCategoryClick = (categoryId: string) => {
    // 先跳转到对应区域
    scrollToSection(categoryId)

    // 如果有子分类，切换展开/收起状态
    const category = navigationData.navigationItems.find(cat => cat.id === categoryId)
    if (category?.subCategories && category.subCategories.length > 0) {
      toggleCategory(categoryId)
    }
  }

  const renderIcon = (iconName?: string) => {
    if (!iconName) return <LucideIcons.Folder className="h-4 w-4" />;

    if (iconName.startsWith('/') || iconName.startsWith('http')) {
      return (
        <Image
          src={iconName}
          alt="icon"
          width={16}
          height={16}
          className="h-4 w-4"
        />
      );
    }

    // Convert icon name to match Lucide icon component name
    const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[iconName] || LucideIcons.Folder;
    return <IconComponent className="h-4 w-4" />;
  }

  // 使用对象存储每个分类的展开状态
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    return navigationData.navigationItems.reduce((acc, category) => {
      acc[category.id] = false
      return acc
    }, {} as Record<string, boolean>)
  })

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }))
  }

  return (
    <div
      className={cn(
        decorated ? "nav-sidebar w-[248px] bg-background" : "w-64 bg-card/60 border-r border-border/60 shadow-md",
        decorated && collapsed && "is-collapsed",
        className
      )}
    >
      <div className={cn(decorated ? "nav-brand flex h-16 items-center px-4" : "flex h-14 items-center px-4")}>
        <Link href="/" className="flex min-w-0 items-center gap-2 font-semibold">
          {decorated ? (
            <span className="nav-brand-mark">
              {siteInfo.appearance.logo ? (
                <span
                  className="nav-brand-logo"
                  role="img"
                  aria-label={siteInfo.basic.title}
                  style={
                    {
                      '--logo-light': `url("${siteInfo.appearance.logo}")`,
                      '--logo-dark': `url("${siteInfo.appearance.logoDark || siteInfo.appearance.logo}")`,
                    } as React.CSSProperties
                  }
                />
              ) : (
                <LucideIcons.Globe className="h-6 w-6" />
              )}
            </span>
          ) : siteInfo.appearance.logo ? (
            <Image
              src={siteInfo.appearance.logo}
              alt={siteInfo.basic.title}
              width={24}
              height={24}
              className="h-6 w-6"
            />
          ) : (
            <LucideIcons.Globe className="h-6 w-6" />
          )}
          {decorated ? (
            <span className="nav-brand-text">
              <span className="nav-brand-name">{siteInfo.basic.title}</span>
              <span className="nav-brand-sub">Aunger Index</span>
            </span>
          ) : (
            <span>{siteInfo.basic.title}</span>
          )}
        </Link>

        {/* 移动模式下的关闭按钮 */}
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto sm:hidden"
            onClick={onClose}
            aria-label="关闭侧边栏"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <ScrollArea className={cn(
        "px-3 py-2",
        decorated ? "nav-scroll h-[calc(100vh-4rem)]" : "h-[calc(100vh-3.5rem)]"
      )}>
        {decorated && <div className="nav-label px-2.5 pb-2 pt-1">COLLECTIONS / 分类</div>}
        <div className={cn(decorated && "nav-list", "space-y-1")}>
          {shownCategories.map((category, index) => (
            <div key={category.id} className={cn(decorated ? "py-0.5" : "py-2")}>
              <div
                className={cn(
                  "flex items-center",
                  decorated && "nav-item rounded-lg border border-transparent transition-colors",
                  decorated && activeId === category.id && "nav-item-active"
                )}
              >
                <Button
                  variant="ghost"
                  className={cn(
                    "flex-1 justify-start font-medium text-muted-foreground hover:text-foreground cursor-pointer",
                    decorated ? "nav-item-btn gap-2.5" : "gap-2"
                  )}
                  onClick={() => handleCategoryClick(category.id)}
                  title={decorated ? category.title : undefined}
                  aria-label={decorated ? category.title : undefined}
                >
                  {decorated ? (
                    <>
                      <span className="nav-num">{String(index + 1).padStart(2, '0')}</span>
                      <span className="nav-item-icon">{renderIcon(category.icon)}</span>
                      <span className="nav-item-title">{category.title}</span>
                      <span className="nav-count">{String(countOf(category)).padStart(2, '0')}</span>
                    </>
                  ) : (
                    <>
                      {renderIcon(category.icon)}
                      <span>{category.title}</span>
                    </>
                  )}
                </Button>

                {category.subCategories && category.subCategories.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn("px-2 hover:bg-transparent cursor-pointer", decorated && "nav-item-chevron")}
                    onClick={() => toggleCategory(category.id)}
                  >
                    {expandedCategories[category.id] ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                )}
              </div>

              {category.subCategories && category.subCategories.length > 0 && (
                <div
                  className={cn(
                    "grid transition-all duration-200 ease-in-out",
                    expandedCategories[category.id] ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="mt-1 ml-4 space-y-1 overflow-hidden">
                    {category.subCategories.map((subCategory) => (
                      <Button
                        key={subCategory.id}
                        variant="ghost"
                        className="w-full justify-start pl-6 text-sm text-muted-foreground/80 hover:text-foreground cursor-pointer"
                        onClick={() => {
                          scrollToSection(subCategory.id)
                          onClose?.()
                        }}
                      >
                        <span>{subCategory.title}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {decorated && (
        <div className="nav-foot">
          <p><strong>人工精选 · 持续更新</strong><br />{visibleCategories.length} 个分类 / {totalCount} 个站点</p>
        </div>
      )}
    </div>
  )
}
