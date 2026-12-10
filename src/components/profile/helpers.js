export { getErrorMessage } from '../../utils/error'

export function formatDate(instant) {
  if (!instant) return ''
  return new Date(instant).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}
