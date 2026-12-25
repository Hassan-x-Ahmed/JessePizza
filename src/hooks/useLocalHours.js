import { useEffect, useState } from 'react'
import { restaurant } from '../config/restaurant.js'

const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: restaurant.timeZone })

// Always use Lockport’s local weekday, even for visitors in other time zones.
export function useLocalHours() {
  const [day, setDay] = useState(() => weekday.format(new Date()))
  useEffect(() => {
    const update = () => setDay(weekday.format(new Date()))
    const timer = setInterval(update, 60000)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return restaurant.hours.find((row) => row.weekdays.includes(day))
}
