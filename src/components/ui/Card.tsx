import { cn } from '../../lib/utils'

export function Card({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-[#27272A] bg-[#18181B] p-4',
        className
      )}
    >
      {children}
    </div>
  )
}
