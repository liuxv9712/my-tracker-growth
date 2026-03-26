import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function daysUntil(date: string): number {
  const now = new Date()
  const target = new Date(date)
  const diff = target.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function getSkillLevel(proficiency: number): 'beginner' | 'intermediate' | 'advanced' | 'expert' {
  if (proficiency < 25) return 'beginner'
  if (proficiency < 50) return 'intermediate'
  if (proficiency < 75) return 'advanced'
  return 'expert'
}

export function getSkillLevelLabel(level: string): string {
  const labels: Record<string, string> = {
    beginner: '入门',
    intermediate: '进阶',
    advanced: '精通',
    expert: '专家',
  }
  return labels[level] || level
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export const motivationalQuotes = [
  { text: "种一棵树最好的时间是十年前，其次是现在。", author: "中国谚语" },
  { text: "不积跬步，无以至千里；不积小流，无以成江海。", author: "荀子" },
  { text: "学如逆水行舟，不进则退。", author: "古训" },
  { text: "千里之行，始于足下。", author: "老子" },
  { text: "宝剑锋从磨砺出，梅花香自苦寒来。", author: "古训" },
  { text: "天行健，君子以自强不息。", author: "周易" },
  { text: "路漫漫其修远兮，吾将上下而求索。", author: "屈原" },
  { text: "业精于勤，荒于嬉；行成于思，毁于随。", author: "韩愈" },
]

export function getRandomQuote() {
  return motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]
}
