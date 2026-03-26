import { useState } from 'react'
import { useStore } from '@/lib/store'
import { daysUntil, generateId } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress-bar'
import { Modal } from '@/components/ui/modal'
import { toast } from '@/components/ui/toast'
import type { Goal, GoalStatus, GoalPriority } from '@/lib/types'
import {
  Plus, Clock, AlertTriangle, CheckCircle2, Circle,
  Trash2, ChevronDown, ChevronUp, GripVertical,
} from 'lucide-react'

const columns: { status: GoalStatus; label: string; icon: React.ElementType; color: string }[] = [
  { status: 'not_started', label: '未开始', icon: Circle, color: 'text-muted-foreground' },
  { status: 'in_progress', label: '进行中', icon: Clock, color: 'text-info' },
  { status: 'completed', label: '已完成', icon: CheckCircle2, color: 'text-success' },
]

const priorityLabels: Record<GoalPriority, string> = {
  low: '低',
  medium: '中',
  high: '高',
}

const priorityColors: Record<GoalPriority, string> = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-info/15 text-info',
  high: 'bg-warning/15 text-warning',
}

export function GoalsPage() {
  const { goals, addGoal, updateGoal, deleteGoal, toggleGoalMilestone } = useStore()
  const [showAdd, setShowAdd] = useState(false)
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    deadline: '',
    priority: 'medium' as GoalPriority,
    category: '学习',
    milestoneTexts: [''],
  })

  const handleAdd = () => {
    if (!form.title.trim()) {
      toast('请输入目标标题', 'error')
      return
    }
    if (!form.deadline) {
      toast('请设置截止日期', 'error')
      return
    }
    const milestones = form.milestoneTexts
      .filter((t) => t.trim())
      .map((text) => ({ id: generateId(), text, done: false }))

    addGoal({
      title: form.title,
      description: form.description,
      deadline: form.deadline,
      progress: 0,
      status: 'not_started',
      priority: form.priority,
      category: form.category,
      milestones,
    })
    setShowAdd(false)
    setForm({ title: '', description: '', deadline: '', priority: 'medium', category: '学习', milestoneTexts: [''] })
    toast('目标已创建')
  }

  const handleStatusChange = (goal: Goal, newStatus: GoalStatus) => {
    updateGoal(goal.id, { status: newStatus })
    if (newStatus === 'completed') {
      toast('恭喜完成目标！')
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">目标管理</h1>
          <p className="text-sm text-muted-foreground mt-1">设定目标、追踪进度、达成成就</p>
        </div>
        <Button variant="amber" onClick={() => setShowAdd(true)}>
          <Plus size={16} className="mr-2" />
          新建目标
        </Button>
      </div>

      {/* Kanban columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {columns.map((col) => {
          const colGoals = goals.filter((g) => g.status === col.status)
          return (
            <div key={col.status} className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <col.icon size={16} className={col.color} />
                <span className="text-sm font-semibold text-foreground">{col.label}</span>
                <span className="text-xs text-muted-foreground ml-auto">
                  {colGoals.length}
                </span>
              </div>

              <div className="space-y-3 min-h-[120px]">
                {colGoals.map((goal) => {
                  const days = daysUntil(goal.deadline)
                  const isExpanded = expandedGoal === goal.id
                  const isOverdue = days < 0 && goal.status !== 'completed'

                  return (
                    <Card key={goal.id} className="glass-card-hover">
                      <CardContent className="p-4 space-y-3">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <p className="text-sm font-medium text-foreground flex-1 pr-2">
                            {goal.title}
                          </p>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityColors[goal.priority]}`}>
                            {priorityLabels[goal.priority]}
                          </span>
                        </div>

                        {/* Deadline */}
                        <div className="flex items-center gap-1 text-xs">
                          {isOverdue ? (
                            <>
                              <AlertTriangle size={12} className="text-destructive" />
                              <span className="text-destructive">已逾期 {Math.abs(days)} 天</span>
                            </>
                          ) : (
                            <>
                              <Clock size={12} className="text-muted-foreground" />
                              <span className="text-muted-foreground">
                                {days === 0 ? '今天截止' : `还剩 ${days} 天`}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Progress */}
                        <ProgressBar
                          value={goal.progress}
                          color={goal.status === 'completed' ? 'success' : isOverdue ? 'warning' : 'info'}
                          size="sm"
                          showLabel
                          animated={false}
                        />

                        {/* Milestones toggle */}
                        {goal.milestones.length > 0 && (
                          <button
                            onClick={() => setExpandedGoal(isExpanded ? null : goal.id)}
                            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
                          >
                            {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                            里程碑 ({goal.milestones.filter((m) => m.done).length}/{goal.milestones.length})
                          </button>
                        )}

                        {/* Milestones list */}
                        {isExpanded && (
                          <div className="space-y-1.5 animate-fade-in">
                            {goal.milestones.map((ms) => (
                              <label
                                key={ms.id}
                                className="flex items-center gap-2 cursor-pointer group"
                              >
                                <input
                                  type="checkbox"
                                  checked={ms.done}
                                  onChange={() => toggleGoalMilestone(goal.id, ms.id)}
                                  className="accent-amber rounded"
                                />
                                <span
                                  className={`text-xs transition-colors ${
                                    ms.done
                                      ? 'text-muted-foreground line-through'
                                      : 'text-foreground'
                                  }`}
                                >
                                  {ms.text}
                                </span>
                              </label>
                            ))}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-1 pt-1 border-t border-border/50">
                          {col.status !== 'completed' && (
                            <select
                              value={goal.status}
                              onChange={(e) => handleStatusChange(goal, e.target.value as GoalStatus)}
                              className="text-xs bg-transparent text-muted-foreground hover:text-foreground cursor-pointer flex-1 outline-none"
                            >
                              <option value="not_started">未开始</option>
                              <option value="in_progress">进行中</option>
                              <option value="completed">已完成</option>
                            </select>
                          )}
                          {col.status === 'completed' && (
                            <span className="text-xs text-success flex-1">已完成</span>
                          )}
                          <button
                            onClick={() => deleteGoal(goal.id)}
                            className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}

                {colGoals.length === 0 && (
                  <div className="border border-dashed border-border/50 rounded-lg p-6 text-center">
                    <p className="text-xs text-muted-foreground">暂无目标</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Add Goal Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="新建目标">
        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">目标标题</label>
            <input
              className="input-field"
              placeholder="例如：完成 React 进阶课程"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">描述</label>
            <textarea
              className="input-field min-h-[80px] resize-none"
              placeholder="详细描述你的目标..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">截止日期</label>
              <input
                type="date"
                className="input-field"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">优先级</label>
              <select
                className="input-field"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as GoalPriority })}
              >
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">里程碑</label>
            <div className="space-y-2">
              {form.milestoneTexts.map((text, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className="input-field flex-1"
                    placeholder={`里程碑 ${i + 1}`}
                    value={text}
                    onChange={(e) => {
                      const arr = [...form.milestoneTexts]
                      arr[i] = e.target.value
                      setForm({ ...form, milestoneTexts: arr })
                    }}
                  />
                  {form.milestoneTexts.length > 1 && (
                    <button
                      onClick={() => {
                        const arr = form.milestoneTexts.filter((_, j) => j !== i)
                        setForm({ ...form, milestoneTexts: arr })
                      }}
                      className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => setForm({ ...form, milestoneTexts: [...form.milestoneTexts, ''] })}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                + 添加里程碑
              </button>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowAdd(false)}>
              取消
            </Button>
            <Button variant="amber" className="flex-1" onClick={handleAdd}>
              创建
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
