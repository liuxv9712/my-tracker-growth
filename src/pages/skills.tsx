import { useState } from 'react'
import { useStore } from '@/lib/store'
import { getSkillLevel, getSkillLevelLabel, generateId } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress-bar'
import { ProgressRing } from '@/components/ui/progress-ring'
import { Modal } from '@/components/ui/modal'
import { toast } from '@/components/ui/toast'
import {
  Plus, TrendingUp, Trash2, Edit3, Save, X,
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'

const categories = ['前端开发', '后端开发', '设计', '语言', '数据科学', '其他']
const colorOptions = [
  { value: 'info', label: '蓝色' },
  { value: 'success', label: '绿色' },
  { value: 'amber', label: '金色' },
  { value: 'warning', label: '橙色' },
]

export function SkillsPage() {
  const { skills, addSkill, updateSkill, deleteSkill, updateSkillProficiency } = useStore()
  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState(0)
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null)

  const [form, setForm] = useState({
    name: '',
    category: categories[0],
    proficiency: 10,
    targetProficiency: 80,
    color: 'info',
  })

  const handleAdd = () => {
    if (!form.name.trim()) {
      toast('请输入技能名称', 'error')
      return
    }
    addSkill({
      ...form,
      icon: 'Code2',
    })
    setShowAdd(false)
    setForm({ name: '', category: categories[0], proficiency: 10, targetProficiency: 80, color: 'info' })
    toast('技能已添加')
  }

  const handleUpdateProficiency = (id: string) => {
    updateSkillProficiency(id, editValue)
    setEditingId(null)
    toast('熟练度已更新')
  }

  const handleDelete = (id: string) => {
    deleteSkill(id)
    if (selectedSkill === id) setSelectedSkill(null)
    toast('技能已删除')
  }

  const chartSkill = skills.find((s) => s.id === (selectedSkill || skills[0]?.id))

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">技能追踪</h1>
          <p className="text-sm text-muted-foreground mt-1">追踪你的技能成长，见证每一步进步</p>
        </div>
        <Button variant="amber" onClick={() => setShowAdd(true)}>
          <Plus size={16} className="mr-2" />
          添加技能
        </Button>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill) => {
          const level = getSkillLevel(skill.proficiency)
          const isEditing = editingId === skill.id
          return (
            <Card
              key={skill.id}
              className={`glass-card-hover cursor-pointer ${selectedSkill === skill.id ? 'border-amber/50 glow-amber' : ''}`}
              onClick={() => setSelectedSkill(skill.id)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <ProgressRing
                      value={skill.proficiency}
                      size={48}
                      strokeWidth={4}
                      color={skill.color as 'amber' | 'info' | 'success' | 'warning'}
                    >
                      <span className="text-xs font-bold text-foreground">{skill.proficiency}</span>
                    </ProgressRing>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{skill.name}</p>
                      <p className="text-xs text-muted-foreground">{skill.category}</p>
                    </div>
                  </div>
                  <span className={`badge-${level}`}>{getSkillLevelLabel(level)}</span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>当前进度</span>
                    <span>目标 {skill.targetProficiency}%</span>
                  </div>
                  <ProgressBar
                    value={skill.proficiency}
                    max={skill.targetProficiency}
                    color={skill.color as 'amber' | 'info' | 'success' | 'warning'}
                    size="sm"
                  />

                  {isEditing ? (
                    <div className="flex items-center gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={editValue}
                        onChange={(e) => setEditValue(Number(e.target.value))}
                        className="flex-1 accent-amber"
                      />
                      <span className="text-xs font-medium text-foreground w-8">{editValue}%</span>
                      <button
                        onClick={() => handleUpdateProficiency(skill.id)}
                        className="p-1 text-success hover:bg-accent rounded transition-colors"
                      >
                        <Save size={14} />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 text-muted-foreground hover:bg-accent rounded transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 mt-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          setEditingId(skill.id)
                          setEditValue(skill.proficiency)
                        }}
                        className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                      >
                        <Edit3 size={12} />
                        更新进度
                      </button>
                      <button
                        onClick={() => handleDelete(skill.id)}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-accent transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {skills.length === 0 && (
        <div className="flex flex-col items-center py-16">
          <img src="/images/empty-state.png" alt="开始成长" className="w-32 h-32 opacity-60 mb-4" />
          <p className="text-muted-foreground">还没有添加任何技能，点击上方按钮开始吧</p>
        </div>
      )}

      {/* Growth Chart */}
      {chartSkill && chartSkill.history.length > 1 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp size={18} className="text-amber" />
              {chartSkill.name} — 成长曲线
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartSkill.history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 34% 14%)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }}
                    tickFormatter={(v) => {
                      const d = new Date(v)
                      return `${d.getMonth() + 1}月`
                    }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: 'hsl(215 20% 55%)' }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'hsl(224 64% 7%)',
                      border: '1px solid hsl(216 34% 14%)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    formatter={(val: number) => [`${val}%`, '熟练度']}
                    labelFormatter={(v) => {
                      const d = new Date(v)
                      return `${d.getFullYear()}年${d.getMonth() + 1}月`
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(38 92% 50%)"
                    strokeWidth={2.5}
                    dot={{ fill: 'hsl(38 92% 50%)', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="添加新技能">
        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">技能名称</label>
            <input
              className="input-field"
              placeholder="例如：React, Python, 设计..."
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">分类</label>
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">
              当前熟练度: {form.proficiency}%
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={form.proficiency}
              onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })}
              className="w-full accent-amber"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">
              目标熟练度: {form.targetProficiency}%
            </label>
            <input
              type="range"
              min={form.proficiency}
              max={100}
              value={form.targetProficiency}
              onChange={(e) => setForm({ ...form, targetProficiency: Number(e.target.value) })}
              className="w-full accent-amber"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">颜色</label>
            <div className="flex gap-2">
              {colorOptions.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setForm({ ...form, color: c.value })}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    form.color === c.value
                      ? 'border-amber bg-amber/10 text-amber'
                      : 'border-border text-muted-foreground hover:border-foreground/30'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowAdd(false)}>
              取消
            </Button>
            <Button variant="amber" className="flex-1" onClick={handleAdd}>
              添加
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
