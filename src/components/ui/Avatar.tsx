import { cn } from '../../lib/cn'

/** Round avatar showing the first letter of a name (no photos in the design's mock data). */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('grid size-8 shrink-0 place-items-center rounded-full bg-soft text-xs font-semibold text-body', className)}>
      {name[0]}
    </span>
  )
}
