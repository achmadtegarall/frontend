export const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toISOString().split('T')[0]
}

export const getTodayDate = () => {
  return new Date().toISOString().split('T')[0]
}

export const addDaysToDate = (date, days) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result.toISOString().split('T')[0]
}

export const getNextWeekDate = () => {
  return addDaysToDate(new Date(), 7)
}

export const getDayName = (date) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return days[new Date(date).getDay()]
}

export const formatTime = (time) => {
  if (!time) return ''
  return time
}

export const getDefaultTime = (type = 'start') => {
  return type === 'start' ? '09:00' : '17:00'
}
