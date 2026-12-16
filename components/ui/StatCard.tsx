import type { ReactNode } from 'react'

export default function StatCard({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}
