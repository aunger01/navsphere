interface LetterAvatarProps {
  title: string
  className?: string
}

// 占位字：取标题首字符（Array.from 防止 emoji / 代理对被截断）。
// 配色按标题确定性哈希映射到研究稿的 6 种柔和色（青/柠檬/蓝/紫/橙/粉），
// 同名永远同色（不用 Math.random），不改任何数据层字段。
const TONE_COUNT = 6

function toneOf(title: string): number {
  let hash = 0
  for (let i = 0; i < title.length; i++) {
    hash = (hash << 5) - hash + title.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash) % TONE_COUNT
}

export function LetterAvatar({ title, className }: LetterAvatarProps) {
  const trimmed = (title || '').trim()
  const letter = Array.from(trimmed)[0]?.toUpperCase() ?? '#'
  const tone = toneOf(trimmed)

  return (
    <div
      aria-hidden="true"
      className={`site-letter tone-${tone} flex items-center justify-center rounded-md font-semibold select-none text-sm sm:text-lg ${className ?? ''}`}
    >
      {letter}
    </div>
  )
}
