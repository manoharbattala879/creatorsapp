/** Pure validation helpers. Each returns an error message, or null when valid. */

export const emailError = (value: string): string | null =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? null : 'Please enter a valid email address.'

export const digitsOnly = (value: string) => value.replace(/\D/g, '')

export const phoneError = (value: string): string | null =>
  digitsOnly(value).length === 10 ? null : 'Please enter a valid 10-digit mobile number.'

/** "98765 43210" style formatting for Indian numbers */
export const formatPhone = (value: string) => {
  const d = digitsOnly(value).slice(0, 10)
  return d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d
}

export const passwordError = (value: string): string | null => {
  if (value.length < 8) return 'Password must be at least 8 characters.'
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value) || !/[^A-Za-z0-9]/.test(value))
    return 'Add a letter, a number and a symbol to make it stronger.'
  return null
}
