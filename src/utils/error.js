/**
 * Extracts a user-facing error message from an Axios/API error or generic Error.
 */
export function getErrorMessage(err, fallback = 'Something went wrong.') {
  const data = err?.response?.data
  if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
    const firstFieldError = Object.values(data.fieldErrors).find(Boolean)
    if (firstFieldError) return firstFieldError
  }
  return data?.message || fallback
}
