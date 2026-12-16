import type { ReactNode } from 'react'

type Props = {
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
}

export default function PageHero({ title, description, children }: Props) {
  return (
    <section className="dashboard-hero">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </section>
  )
}
