import { useMemo } from 'react'
import { useStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ProgressRing } from '@/components/ui/progress-ring'
import { Button } from '@/components/ui/button'
import {
  Sparkles, Target, Trophy, TrendingUp, BookOpen,
  Calendar, Download, Star,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  PieChart, Pie, Cell,
} from 'recharts'

const COLORS = ['hsl(38 92% 50%)', 'hsl(217 91% 60%)', 'hsl(142 71% 45%)', 'hsl(25 95% 53%)']

export function YearReviewPage() {
  const { skills, goals, achievements } = useStore()
  const currentYear = new Date().getFullYear()

  const yearAchievements = achievements.filter(
    (a) => new Date(a.date).getFullYear() === currentYear
  )
  const completedGoals = goals.filter((g) => g.status === 'completed')
  const totalGrowth = useMemo(() => {
    if (skills.length === 0) return 0
    return Math.round(
      skills.reduce((acc, s) => {
        const firstVal = s.history[0]?.value || 0
        return acc + (s.proficiency - firstVal)
      }, 0) / skills.length
    )
  }, [skills])

  // Skill radar data
  const radarData = skills.slice(0, 6).map((s) => ({
    name: s.name,
    value: s.proficiency,
    fullMark: 100,
  }))

  // Monthly achievement count
  const monthlyData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => ({
      name: `${i + 1}月`,
      count: 0,
    }))
    yearAchievements.forEach((a) => {
      const m = new Date(a.date).getMonth()
      months[m].count++
    })
    return months
  }, [yearAchievements])

  // Category distribution
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {}
    yearAchievements.forEach((a) => {
      map[a.category] = (map[a.category] || 0) + 1
    })
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [yearAchievements])

  const handleExport = () => {
    const content = `
# ${currentYear} 年度成长报告

## 概览
- 学习技能: ${skills.length} 个
- 完成目标: ${completedGoals.length} 个
- 获得成就: ${yearAchievements.length} 个
- 平均成长: +${totalGrowth}%

## 技能详情
${skills.map((s) => `- ${s.name}: ${s.proficiency}% (${s.category})`).join('\n')}

## 成就列表
${yearAchievements.map((a) => `- [${a.date}] ${a.title}: ${a.description}`).join('\n')}

---
由 GrowthPath 生成
    `.trim()

    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `growth-review-${currentYear}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            <span className="gradient-amber-text">{currentYear}</span> 年终回顾
          </h1>
          <p className="text-sm text-muted-foreground mt-1">回顾这一年的成长历程</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download size={16} className="mr-2" />
          导出报告
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ReviewStat icon={Sparkles} label="学习技能" value={skills.length} unit="个" color="amber" />
        <ReviewStat icon={Target} label="完成目标" value={completedGoals.length} unit="个" color="info" />
        <ReviewStat icon={Trophy} label="获得成就" value={yearAchievements.length} unit="个" color="amber" />
        <ReviewStat icon={TrendingUp} label="平均成长" value={totalGrowth} unit="%" color="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Star size={18} className="text-amber" />
              技能雷达图
            </CardTitle>
          </CardHeader>
          <CardContent>
            {radarData.length > 0 ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(216 34% 14%)" />
                    <PolarAngleAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }}
                    />
                    <Radar
                      dataKey="value"
                      stroke="hsl(38 92% 50%)"
                      fill="hsl(38 92% 50%)"
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">暂无技能数据</p>
            )}
          </CardContent>
        </Card>

        {/* Monthly achievements */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar size={18} className="text-info" />
              月度成就分布
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'hsl(224 64% 7%)',
                      border: '1px solid hsl(216 34% 14%)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    formatter={(val: number) => [`${val} 个`, '成就']}
                  />
                  <Bar dataKey="count" fill="hsl(38 92% 50%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category distribution + Top skills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Trophy size={18} className="text-amber" />
              成就分类
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <div className="h-64 flex items-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(224 64% 7%)',
                        border: '1px solid hsl(216 34% 14%)',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {categoryData.map((item, i) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {item.name} ({item.value})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">暂无数据</p>
            )}
          </CardContent>
        </Card>

        {/* Top performing skills */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp size={18} className="text-success" />
              技能排行
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-5">
              {[...skills]
                .sort((a, b) => b.proficiency - a.proficiency)
                .slice(0, 5)
                .map((skill, i) => (
                  <div key={skill.id} className="flex items-center gap-4">
                    <span className="text-lg font-bold gradient-amber-text w-6 text-center">
                      {i + 1}
                    </span>
                    <ProgressRing
                      value={skill.proficiency}
                      size={44}
                      strokeWidth={3}
                      color={skill.color as 'amber' | 'info' | 'success' | 'warning'}
                    >
                      <span className="text-[10px] font-bold text-foreground">{skill.proficiency}</span>
                    </ProgressRing>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{skill.name}</p>
                      <p className="text-xs text-muted-foreground">{skill.category}</p>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ReviewStat({
  icon: Icon,
  label,
  value,
  unit,
  color,
}: {
  icon: React.ElementType
  label: string
  value: number
  unit: string
  color: 'amber' | 'info' | 'success' | 'warning'
}) {
  const bgMap = {
    amber: 'gradient-amber',
    info: 'bg-info',
    success: 'bg-success',
    warning: 'bg-warning',
  }

  return (
    <Card className="p-5 text-center">
      <div className={`w-12 h-12 rounded-xl ${bgMap[color]} flex items-center justify-center mx-auto mb-3`}>
        <Icon size={22} className="text-card" />
      </div>
      <p className="text-3xl font-bold text-foreground animate-count-up">
        {value}<span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>
      </p>
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
    </Card>
  )
}
