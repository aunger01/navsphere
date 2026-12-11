interface ContainerProps {
  children: React.ReactNode
  // fluid=true 时去掉水平内边距（首页侧栏需贴死视口左边，研究稿方向）；
  // 不传时行为与原来完全一致，不影响其它页面。
  fluid?: boolean
}

export function Container({ children, fluid = false }: ContainerProps) {
  return (
    <div className={`w-full ${fluid ? '' : 'mx-auto max-w-screen-2xl px-2.5 md:px-20'}`}>
      {children}
    </div>
  )
}
