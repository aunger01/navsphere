import type { Metadata } from 'next'

/** 深色主题用的 favicon（柠檬绿版 logo，透明底） */
const DARK_FAVICON = '/assets/images/favicon-dark-32.png'
/** iOS 主屏图标（180px，米白底，不能用透明底） */
const APPLE_TOUCH_ICON = '/assets/images/apple-touch-icon.png'

/**
 * 站点图标配置：图形与侧栏 logo 同源（A + 放大镜），只是深浅两套配色。
 * - 浅色主题：用传入的图标（默认取 site.json 的 appearance.favicon）
 * - 深色主题：自动换成深色版，浏览器按 prefers-color-scheme 自行选
 * - 不支持 media 的旧浏览器：回落到 /favicon.ico（多尺寸，补齐原先缺失的文件）
 */
export function buildFavicons(lightIcon: string): Metadata['icons'] {
  return {
    icon: [
      { url: lightIcon, type: 'image/png', sizes: '32x32', media: '(prefers-color-scheme: light)' },
      { url: DARK_FAVICON, type: 'image/png', sizes: '32x32', media: '(prefers-color-scheme: dark)' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
    apple: APPLE_TOUCH_ICON,
  }
}
