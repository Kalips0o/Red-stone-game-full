import type { PropsWithChildren } from 'react'

export function Heading({ children }: PropsWithChildren) {
  return <h1 className="game-heading">{children}</h1>
}
