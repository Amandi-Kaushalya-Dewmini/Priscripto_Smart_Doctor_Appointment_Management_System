export function stripDoctorTitle(name) {
  if (!name) return ''
  return name.toString().replace(/^\s*Dr\.?(?:\s+|$)/i, '').trim()
}

export function formatDoctorName(name) {
  const stripped = stripDoctorTitle(name)
  return stripped ? `Dr. ${stripped}` : ''
}
