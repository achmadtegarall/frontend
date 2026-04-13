export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const validatePhone = (phone) => {
  const re = /^[\d\s\-+()]+$/
  return re.test(phone)
}

export const validateDateRange = (startDate, endDate, maxDays = 7) => {
  if (!startDate || !endDate) return { valid: false, days: 0 }

  const start = new Date(startDate)
  const end = new Date(endDate)
  const diffTime = end - start
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  return {
    valid: diffDays >= 0 && diffDays <= maxDays,
    days: diffDays,
  }
}

export const isRequired = (value) => {
  if (Array.isArray(value)) return value.length > 0
  return !!value || value === 0
}

export const minLength = (value, min) => {
  if (!value) return false
  return value.length >= min
}

export const maxLength = (value, max) => {
  if (!value) return true
  return value.length <= max
}

export const minValue = (value, min) => {
  return Number(value) >= min
}

export const maxValue = (value, max) => {
  return Number(value) <= max
}
