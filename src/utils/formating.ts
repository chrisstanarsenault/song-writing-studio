export const normalizeString = (string: string) => {
  return string.replace(/ /g, '_')
}

export const unnormalizeString = (string: string) => {
  return string.replace(/_/g, ' ')
}

export const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

export const formatRelativeDate = (isoDate: string): string => {
  const date = new Date(isoDate)
  const now = new Date()

  if (Number.isNaN(date.getTime())) return 'Unknown date'

  // Convert local calendar dates to comparable day numbers.
  const dayNumber = (value: Date): number =>
    Date.UTC(
      value.getFullYear(),
      value.getMonth(),
      value.getDate()
    ) / 86_400_000

  const daysAgo = dayNumber(now) - dayNumber(date)

  if (daysAgo === 0) return 'Today'
  if (daysAgo === 1) return 'Yesterday'
  if (daysAgo >= 2 && daysAgo <= 7) return `${daysAgo} days ago`

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
