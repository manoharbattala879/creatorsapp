import clsx, { type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Joins conditional class names (clsx) AND resolves Tailwind conflicts (tailwind-merge),
 * so a component's default 'text-white' loses to a caller's 'text-ink' instead of depending on CSS order.
 *   cn('px-2 px-4', cond && 'font-bold')  ->  'px-4 font-bold'
 */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
