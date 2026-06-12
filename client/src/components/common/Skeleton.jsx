// src/components/common/Skeleton.jsx
export function MovieCardSkeleton() {
  return (
    <div className="card">
      <div className="aspect-[2/3] skeleton" />
      <div className="p-3 space-y-2">
        <div className="skeleton h-4 rounded w-3/4" />
        <div className="skeleton h-3 rounded w-1/2" />
        <div className="skeleton h-3 rounded w-1/3" />
      </div>
    </div>
  )
}

export function MovieDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-96 rounded-2xl" />
      <div className="grid grid-cols-3 gap-6">
        <div className="skeleton h-6 rounded" />
        <div className="skeleton h-6 rounded" />
        <div className="skeleton h-6 rounded" />
      </div>
      <div className="space-y-2">
        <div className="skeleton h-4 rounded" />
        <div className="skeleton h-4 rounded w-4/5" />
        <div className="skeleton h-4 rounded w-3/5" />
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="skeleton h-10 rounded" />
          ))}
        </div>
      ))}
    </div>
  )
}

export default function Skeleton({ className = '' }) {
  return <div className={`skeleton rounded ${className}`} />
}
