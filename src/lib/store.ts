import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Skill, Goal, Achievement, UserProfile } from './types'
import { generateId } from './utils'

interface Store {
  skills: Skill[]
  goals: Goal[]
  achievements: Achievement[]
  profile: UserProfile

  // Skill actions
  addSkill: (skill: Omit<Skill, 'id' | 'history' | 'createdAt' | 'updatedAt'>) => void
  updateSkill: (id: string, updates: Partial<Skill>) => void
  deleteSkill: (id: string) => void
  updateSkillProficiency: (id: string, proficiency: number) => void

  // Goal actions
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateGoal: (id: string, updates: Partial<Goal>) => void
  deleteGoal: (id: string) => void
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void

  // Achievement actions
  addAchievement: (achievement: Omit<Achievement, 'id'>) => void
  deleteAchievement: (id: string) => void

  // Profile actions
  updateProfile: (updates: Partial<UserProfile>) => void
}

const defaultProfile: UserProfile = {
  name: '成长旅者',
  bio: '记录每一步成长，见证每一次蜕变',
  avatar: '',
  isPublic: false,
  joinedDate: new Date().toISOString(),
}

const defaultSkills: Skill[] = [
  {
    id: 'sk1',
    name: 'React',
    category: '前端开发',
    proficiency: 72,
    targetProficiency: 90,
    icon: 'Code2',
    color: 'info',
    history: [
      { date: '2025-01-01', value: 30 },
      { date: '2025-03-01', value: 45 },
      { date: '2025-06-01', value: 58 },
      { date: '2025-09-01', value: 65 },
      { date: '2026-01-01', value: 72 },
    ],
    createdAt: '2025-01-01',
    updatedAt: '2026-03-01',
  },
  {
    id: 'sk2',
    name: 'TypeScript',
    category: '前端开发',
    proficiency: 65,
    targetProficiency: 85,
    icon: 'FileCode',
    color: 'info',
    history: [
      { date: '2025-02-01', value: 20 },
      { date: '2025-05-01', value: 35 },
      { date: '2025-08-01', value: 50 },
      { date: '2026-01-01', value: 65 },
    ],
    createdAt: '2025-02-01',
    updatedAt: '2026-03-01',
  },
  {
    id: 'sk3',
    name: 'UI/UX 设计',
    category: '设计',
    proficiency: 45,
    targetProficiency: 80,
    icon: 'Palette',
    color: 'amber',
    history: [
      { date: '2025-04-01', value: 15 },
      { date: '2025-07-01', value: 28 },
      { date: '2025-11-01', value: 38 },
      { date: '2026-02-01', value: 45 },
    ],
    createdAt: '2025-04-01',
    updatedAt: '2026-02-01',
  },
  {
    id: 'sk4',
    name: 'Python',
    category: '后端开发',
    proficiency: 58,
    targetProficiency: 75,
    icon: 'Terminal',
    color: 'success',
    history: [
      { date: '2025-03-01', value: 25 },
      { date: '2025-06-01', value: 40 },
      { date: '2025-10-01', value: 52 },
      { date: '2026-01-01', value: 58 },
    ],
    createdAt: '2025-03-01',
    updatedAt: '2026-01-01',
  },
  {
    id: 'sk5',
    name: '英语写作',
    category: '语言',
    proficiency: 82,
    targetProficiency: 95,
    icon: 'BookOpen',
    color: 'warning',
    history: [
      { date: '2025-01-01', value: 55 },
      { date: '2025-04-01', value: 65 },
      { date: '2025-08-01', value: 74 },
      { date: '2026-01-01', value: 82 },
    ],
    createdAt: '2025-01-01',
    updatedAt: '2026-01-01',
  },
]

const defaultGoals: Goal[] = [
  {
    id: 'g1',
    title: '完成 React 高级进阶课程',
    description: '系统学习 React 性能优化、自定义 Hook、状态管理等高级主题',
    deadline: '2026-06-30',
    progress: 60,
    status: 'in_progress',
    priority: 'high',
    category: '学习',
    milestones: [
      { id: 'm1', text: '完成性能优化章节', done: true },
      { id: 'm2', text: '完成自定义 Hook 章节', done: true },
      { id: 'm3', text: '完成状态管理章节', done: false },
      { id: 'm4', text: '完成实战项目', done: false },
    ],
    createdAt: '2026-01-15',
    updatedAt: '2026-03-20',
  },
  {
    id: 'g2',
    title: '构建个人作品集网站',
    description: '设计并开发一个展示项目经验和技能的个人网站',
    deadline: '2026-04-30',
    progress: 35,
    status: 'in_progress',
    priority: 'medium',
    category: '项目',
    milestones: [
      { id: 'm5', text: '完成设计稿', done: true },
      { id: 'm6', text: '搭建项目框架', done: true },
      { id: 'm7', text: '实现核心页面', done: false },
      { id: 'm8', text: '部署上线', done: false },
    ],
    createdAt: '2026-02-01',
    updatedAt: '2026-03-18',
  },
  {
    id: 'g3',
    title: '阅读 12 本技术书籍',
    description: '2026 年计划阅读 12 本技术和个人成长类书籍',
    deadline: '2026-12-31',
    progress: 25,
    status: 'in_progress',
    priority: 'low',
    category: '学习',
    milestones: [
      { id: 'm9', text: '《代码整洁之道》', done: true },
      { id: 'm10', text: '《设计模式》', done: true },
      { id: 'm11', text: '《深入理解 TypeScript》', done: true },
      { id: 'm12', text: '更多书籍...', done: false },
    ],
    createdAt: '2026-01-01',
    updatedAt: '2026-03-15',
  },
  {
    id: 'g4',
    title: '获得 AWS 认证',
    description: '通过 AWS Solutions Architect 认证考试',
    deadline: '2026-09-30',
    progress: 0,
    status: 'not_started',
    priority: 'medium',
    category: '认证',
    milestones: [
      { id: 'm13', text: '完成在线课程', done: false },
      { id: 'm14', text: '刷完模拟题', done: false },
      { id: 'm15', text: '通过认证考试', done: false },
    ],
    createdAt: '2026-03-01',
    updatedAt: '2026-03-01',
  },
]

const defaultAchievements: Achievement[] = [
  {
    id: 'a1',
    title: '代码启航',
    description: '完成第一个 React 项目，正式踏上前端开发之路',
    category: '里程碑',
    icon: 'Rocket',
    date: '2025-03-15',
  },
  {
    id: 'a2',
    title: '百日精进',
    description: '连续学习编程 100 天，养成了良好的学习习惯',
    category: '坚持',
    icon: 'Flame',
    date: '2025-06-20',
  },
  {
    id: 'a3',
    title: '开源贡献者',
    description: '首次为开源项目提交 PR 并被合并',
    category: '社区',
    icon: 'GitBranch',
    date: '2025-09-10',
  },
  {
    id: 'a4',
    title: 'TypeScript 进阶',
    description: 'TypeScript 熟练度突破 60%，能够独立编写复杂类型',
    category: '技能',
    icon: 'Award',
    date: '2025-12-01',
  },
  {
    id: 'a5',
    title: '年度读书达人',
    description: '2025 年成功阅读 15 本技术书籍，超额完成目标',
    category: '学习',
    icon: 'BookOpen',
    date: '2025-12-31',
  },
  {
    id: 'a6',
    title: '全栈初探',
    description: '完成第一个全栈项目，前后端均独立完成',
    category: '里程碑',
    icon: 'Layers',
    date: '2026-02-14',
  },
]

export const useStore = create<Store>()(
  persist(
    (set) => ({
      skills: defaultSkills,
      goals: defaultGoals,
      achievements: defaultAchievements,
      profile: defaultProfile,

      addSkill: (skill) =>
        set((state) => ({
          skills: [
            ...state.skills,
            {
              ...skill,
              id: generateId(),
              history: [{ date: new Date().toISOString(), value: skill.proficiency }],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),

      updateSkill: (id, updates) =>
        set((state) => ({
          skills: state.skills.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
          ),
        })),

      deleteSkill: (id) =>
        set((state) => ({
          skills: state.skills.filter((s) => s.id !== id),
        })),

      updateSkillProficiency: (id, proficiency) =>
        set((state) => ({
          skills: state.skills.map((s) =>
            s.id === id
              ? {
                  ...s,
                  proficiency,
                  history: [...s.history, { date: new Date().toISOString(), value: proficiency }],
                  updatedAt: new Date().toISOString(),
                }
              : s
          ),
        })),

      addGoal: (goal) =>
        set((state) => ({
          goals: [
            ...state.goals,
            {
              ...goal,
              id: generateId(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        })),

      updateGoal: (id, updates) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, ...updates, updatedAt: new Date().toISOString() } : g
          ),
        })),

      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),

      toggleGoalMilestone: (goalId, milestoneId) =>
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== goalId) return g
            const milestones = g.milestones.map((m) =>
              m.id === milestoneId ? { ...m, done: !m.done } : m
            )
            const doneCount = milestones.filter((m) => m.done).length
            const progress = Math.round((doneCount / milestones.length) * 100)
            return { ...g, milestones, progress, updatedAt: new Date().toISOString() }
          }),
        })),

      addAchievement: (achievement) =>
        set((state) => ({
          achievements: [
            ...state.achievements,
            { ...achievement, id: generateId() },
          ],
        })),

      deleteAchievement: (id) =>
        set((state) => ({
          achievements: state.achievements.filter((a) => a.id !== id),
        })),

      updateProfile: (updates) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),
    }),
    {
      name: 'growth-tracker-storage',
    }
  )
)
