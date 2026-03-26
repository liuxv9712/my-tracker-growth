import { useState, useMemo } from 'react'
import { useStore } from '@/lib/store'
import { formatDate } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { toast } from '@/components/ui/toast'
import {
  Plus, Trophy, Rocket, Flame, GitBranch, Award,
  BookOpen, Layers, Star, Trash2, Filter,
} from 'lucide-react'

const iconMap: Record<string, React.ElementType> = {
  Rocket, Flame, GitBranch, Award, BookOpen, Layers, Star, Trophy,
}

const achievementCategories = ['全部', '里程碑', '坚持', '社区', '技能', '学习']
const iconOptions = ['Trophy', 'Rocket', 'Flame', 'Award', 'Star', 'BookOpen', 'Layers', 'GitBranch']

export function AchievementsPage() {
  const { achievements, addAchievement, deleteAchievement } = useStore()
  const [showAdd, setShowAdd] = useState(false)
  const [filter, setFilter] = useState('全部')

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '里程碑',
    icon: 'Trophy',
    date: new Date().toISOString().split('T')[0],
  })

  const filtered = useMemo(() => {
    const list = filter === '全部' ? achievements : achievements.filter((a) => a.category === filter)
    return [...list].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [achievements, filter])

  const handleAdd = () => {
    if (!form.title.trim()) {
      toast('请输入成就名称', 'error')
      return
    }
    addAchievement({
      title: form.title,
      description: form.description,
      category: form.category,
      icon: form.icon,
      date: form.date,
    })
    setShowAdd(false)
    setForm({ title: '', description: '', category: '里程碑', icon: 'Trophy', date: new Date().toISOString().split('T')[0] })
    toast('成就已记录！')
  }

  // Group by year
  const grouped = useMemo(() => {
    const map: Record<string, typeof filtered> = {}
    filtered.forEach((a) => {
      const year = new Date(a.date).getFullYear().toString()
      if (!map[year]) map[year] = []
      map[year].push(a)
    })
    return Object.entries(map).sort(([a], [b]) => Number(b) - Number(a))
  }, [filtered])

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">成就里程碑</h1>
          <p className="text-sm text-muted-foreground mt-1">记录你的每一个闪光时刻</p>
        </div>
        <Button variant="amber" onClick={() => setShowAdd(true)}>
          <Plus size={16} className="mr-2" />
          记录成就
        </Button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter size={14} className="text-muted-foreground" />
        {achievementCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              filter === cat
                ? 'gradient-amber text-card'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="space-y-10">
        {grouped.map(([year, items]) => (
          <div key={year}>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xl font-bold gradient-amber-text">{year}</span>
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">{items.length} 个成就</span>
            </div>

            <div className="relative pl-8">
              {/* Timeline line */}
              <div className="absolute left-[11px] top-2 bottom-2 w-px bg-gradient-to-b from-amber via-amber/30 to-transparent" />

              <div className="space-y-6">
                {items.map((ach, idx) => {
                  const Icon = iconMap[ach.icon] || Trophy
                  return (
                    <div key={ach.id} className="relative animate-slide-in-left" style={{ animationDelay: `${idx * 0.05}s` }}>
                      {/* Dot */}
                      <div className="absolute -left-8 top-3 w-[22px] h-[22px] rounded-full gradient-amber flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-card" />
                      </div>

                      <Card className="glass-card-hover">
                        <CardContent className="p-5">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl gradient-amber flex items-center justify-center flex-shrink-0">
                              <Icon size={22} className="text-card" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <div>
                                  <p className="text-sm font-semibold text-foreground">{ach.title}</p>
                                  <p className="text-xs text-muted-foreground mt-1">{ach.description}</p>
                                </div>
                                <button
                                  onClick={() => {
                                    deleteAchievement(ach.id)
                                    toast('成就已删除')
                                  }}
                                  className="p-1 text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                              <div className="flex items-center gap-3 mt-3">
                                <span className="badge-advanced">{ach.category}</span>
                                <span className="text-xs text-muted-foreground">{formatDate(ach.date)}</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center py-16">
          <img src="/images/achievement-glow.png" alt="成就" className="w-32 h-32 opacity-40 mb-4" />
          <p className="text-muted-foreground">还没有记录任何成就</p>
        </div>
      )}

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="记录新成就">
        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">成就名称</label>
            <input
              className="input-field"
              placeholder="例如：通过了 AWS 认证"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">描述</label>
            <textarea
              className="input-field min-h-[80px] resize-none"
              placeholder="描述这个成就..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">分类</label>
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {achievementCategories.filter((c) => c !== '全部').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">日期</label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">图标</label>
            <div className="flex gap-2 flex-wrap">
              {iconOptions.map((ico) => {
                const Ic = iconMap[ico] || Trophy
                return (
                  <button
                    key={ico}
                    onClick={() => setForm({ ...form, icon: ico })}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-all ${
                      form.icon === ico
                        ? 'gradient-amber text-card border-transparent'
                        : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/30'
                    }`}
                  >
                    <Ic size={18} />
                  </button>
                )
              })}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowAdd(false)}>
              取消
            </Button>
            <Button variant="amber" className="flex-1" onClick={handleAdd}>
              记录
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
