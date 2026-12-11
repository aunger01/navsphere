export interface SiteConfig {
  basic: {
    title: string
    description: string
    keywords: string
  }
  appearance: {
    logo: string
    /** 深色模式专用 logo（可选）；未配置时回落到 logo */
    logoDark?: string
    favicon: string
    theme: 'light' | 'dark' | 'system'
  }
  navigation: {
    linkTarget: '_blank' | '_self'
  }
}

export interface SiteInfo {
  basic: {
    title: string
    description: string
    keywords: string
  }
  appearance: {
    logo: string
    /** 深色模式专用 logo（可选）；未配置时回落到 logo */
    logoDark?: string
    favicon: string
    theme: string
  }
  navigation: {
    linkTarget: string
  }
} 