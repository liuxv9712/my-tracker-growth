export interface Skill {
  id: string
  name: string
  category: string
  proficiency: number
  targetProficiency: number
  icon: string
  color: string
  history: { date: string; value: number }[]
  createdAt: string
  updatedAt: string
}

export interface Goal {
  id: string
  title: string
  description: string
  deadline: string
  progress: number
  status: 'not_started' | 'in_progress' | 'completed'
  priority: 'low' | 'medium' | 'high'
  category: string
  milestones: { id: string; text: string; done: boolean }[]
  createdAt: string
  updatedAt: string
}

export interface Achievement {
  id: string
  title: string
  description: string
  category: string
  icon: string
  date: string
  relatedSkill?: string
  relatedGoal?: string
}

export interface UserProfile {
  name: string
  bio: string
  avatar: string
  isPublic: boolean
  joinedDate: string
}

export interface AppState {
  skills: Skill[]
  goals: Goal[]
  achievements: Achievement[]
  profile: UserProfile
}

export type GoalStatus = Goal['status']
export type GoalPriority = Goal['priority']
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'
