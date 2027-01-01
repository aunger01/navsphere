'use client'

import { useEffect, useState } from 'react'
import { Palette } from 'lucide-react'
import { Button } from '@/registry/new-york/ui/button'

const SKIN_KEY = 'aunger-navsphere-skin'
type Skin = 'tech' | 'fresh'

export function SkinToggle() {
  const [skin, setSkin] = useState<Skin>('tech')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SKIN_KEY)
      if (saved === 'fresh' || saved === 'tech') {
        setSkin(saved)
        document.documentElement.setAttribute('data-skin', saved)
      }
    } catch {
      // localStorage 不可用时保持默认科技皮肤
    }
  }, [])

  const toggle = () => {
    const next: Skin = skin === 'fresh' ? 'tech' : 'fresh'
    setSkin(next)
    document.documentElement.setAttribute('data-skin', next)
    try {
      window.localStorage.setItem(SKIN_KEY, next)
    } catch {
      // 忽略写入失败
    }
  }

  const label = skin === 'fresh' ? '切换科技皮肤' : '切换清新皮肤'

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      className="top-tool-btn"
      title={label}
      aria-label={label}
    >
      <Palette className="h-4 w-4" />
    </Button>
  )
}
