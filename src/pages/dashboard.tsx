import { useStore } from '@/lib/store'
import { getRandomQuote, getSkillLevel, getSkillLevelLabel, daysUntil, formatDate } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ProgressRing } from '@/components/ui/progress-ring'
import { ProgressBar } from '@/components/ui/progress-bar'
import {
  Sparkles, Target, Trophy, TrendingUp, Clock,
  ArrowRight, Quote,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMemo } from 'react'

export function DashboardPage() {
  const { skills, goals, achievements } = useStore()
  const quote = useMemo(() => getRandomQuote(), [])

  const activeGoals = goals.filter((g) => g.status === 'in_progress')
  const completedGoals = goals.filter((g) => g.status === 'completed')
  const avgProficiency = skills.length
    ? Math.round(skills.reduce((a, b) => a + b.proficiency, 0) / skills.length)
    : 0

  const topSkills = [...skills].sort((a, b) => b.proficiency - a.proficiency).slice(0, 4)
  const recentAchievements = [...achievements].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  ).slice(0, 4)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header with hero background */}
      <div className="relative overflow-hidden rounded-xl p-8" style={{ minHeight: 200 }}>
        <img
          src="/images/hero-bg.png"
          alt="成长之路"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            欢迎回来，<span className="gradient-amber-text">成长旅者</span>
          </h1>
          <p className="text-muted-foreground text-base max-w-md">
            持续追踪你的技能成长、目标进度和重要成就
          </p>
          <div className="mt-6 flex items-start gap-2 max-w-lg">
            <Quote size={16} className="text-amber flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-foreground/80 italic">{quote.text}</p>
              <p className="text-xs text-muted-foreground mt-1">— {quote.author}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Sparkles}
          label="学习中的技能"
          value={skills.length}
          sub={`平均熟练度 ${avgProficiency}%`}
          color="amber"
        />
        <StatCard
          icon={Target}
          label="进行中的目标"
          value={activeGoals.length}
          sub={`已完成 ${completedGoals.length} 个`}
          color="info"
        />
        <StatCard
          icon={Trophy}
          label="解锁的成就"
          value={achievements.length}
          sub="持续积累中"
          color="amber"
        />
        <StatCard
          icon={TrendingUp}
          label="成长天数"
          value={Math.floor((Date.now() - new Date('2025-01-01').getTime()) / 86400000)}
          sub="从第一天开始"
          color="success"
        />
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skills overview */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Sparkles size={18} className="text-amber" />
                技能概览
              </CardTitle>
              <Link
                to="/skills"
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                查看全部 <ArrowRight size={12} />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              {topSkills.map((skill) => {
                const level = getSkillLevel(skill.proficiency)
                return (
                  <div key={skill.id} className="flex flex-col items-center gap-3">
                    <ProgressRing
                      value={skill.proficiency}
                      size={72}
                      strokeWidth={5}
                      color={skill.color as 'amber' | 'info' | 'success' | 'warning'}
                    >
                      <span className="text-sm font-bold text-foreground">
                        {skill.proficiency}%
                      </span>
                    </ProgressRing>
                    <div className="text-center">
                      <p className="text-sm font-medium text-foreground">{skill.name}</p>
                      <span className={`badge-${level}`}>
                        {getSkillLevelLabel(level)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Active goals */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Target size={18} className="text-info" />
                活跃目标
              </CardTitle>
              <Link
                to="/goals"
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                查看全部 <ArrowRight size={12} />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeGoals.slice(0, 4).map((goal) => {
                const days = daysUntil(goal.deadline)
                return (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">{goal.title}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock size={12} />
                        {days > 0 ? `${days}天` : '已逾期'}
                      </div>
                    </div>
                    <ProgressBar
                      value={goal.progress}
                      color={goal.priority === 'high' ? 'warning' : 'info'}
                      size="sm"
                      showLabel
                    />
                  </div>
                )
              })}
              {activeGoals.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  暂无进行中的目标
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent achievements */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Trophy size={18} className="text-amber" />
              最近成就
            </CardTitle>
            <Link
              to="/achievements"
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
            >
              查看全部 <ArrowRight size={12} />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentAchievements.map((ach) => (
              <div
                key={ach.id}
                className="glass-card-hover p-4 flex flex-col gap-2"
              >
                <div className="w-10 h-10 rounded-lg gradient-amber flex items-center justify-center">
                  <Trophy size={18} className="text-card" />
                </div>
                <p className="text-sm font-medium text-foreground">{ach.title}</p>
                <p className="text-xs text-muted-foreground line-clamp-2">{ach.description}</p>
                <p className="text-xs text-muted-foreground mt-auto">{formatDate(ach.date)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType
  label: string
  value: number
  sub: string
  color: 'amber' | 'info' | 'success' | 'warning'
}) {
  const iconBg = {
    amber: 'gradient-amber',
    info: 'bg-info',
    success: 'bg-success',
    warning: 'bg-warning',
  }

  return (
    <Card className="p-5">
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-lg ${iconBg[color]} flex items-center justify-center flex-shrink-0`}>
          <Icon size={18} className="text-card" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground mt-0.5">{value}</p>
          <p className="text-xs text-muted-foreground mt-1">{sub}</p>
        </div>
      </div>
    </Card>
  )
}
