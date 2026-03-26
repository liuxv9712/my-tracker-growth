import { useState } from 'react'
import { useStore } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/toast'
import {
  User, Lock, Unlock, Save, Eye, EyeOff, Palette,
} from 'lucide-react'

export function SettingsPage() {
  const { profile, updateProfile } = useStore()
  const [form, setForm] = useState({
    name: profile.name,
    bio: profile.bio,
  })
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    updateProfile({ name: form.name, bio: form.bio })
    toast('设置已保存')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleTogglePublic = () => {
    updateProfile({ isPublic: !profile.isPublic })
    toast(profile.isPublic ? '作品集已设为私密' : '作品集已公开')
  }

  const handleResetData = () => {
    if (window.confirm('确定要清除所有数据吗？此操作不可撤销。')) {
      localStorage.removeItem('growth-tracker-storage')
      window.location.reload()
    }
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">设置</h1>
        <p className="text-sm text-muted-foreground mt-1">管理你的个人资料和偏好设置</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User size={18} className="text-amber" />
            个人资料
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">昵称</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="你的昵称"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1.5 block">个人简介</label>
            <textarea
              className="input-field min-h-[80px] resize-none"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="介绍一下你自己..."
            />
          </div>
          <Button variant="amber" onClick={handleSave}>
            <Save size={16} className="mr-2" />
            {saved ? '已保存' : '保存'}
          </Button>
        </CardContent>
      </Card>

      {/* Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            {profile.isPublic ? <Unlock size={18} className="text-success" /> : <Lock size={18} className="text-muted-foreground" />}
            隐私设置
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">作品集可见性</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {profile.isPublic ? '你的成长作品集对所有人可见' : '仅自己可以查看'}
              </p>
            </div>
            <button
              onClick={handleTogglePublic}
              className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                profile.isPublic ? 'bg-success' : 'bg-muted'
              }`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-foreground transition-transform duration-200 ${
                  profile.isPublic ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-accent/50">
            {profile.isPublic ? (
              <>
                <Eye size={16} className="text-success" />
                <span className="text-xs text-foreground">公开 — 他人可以查看你的成长历程</span>
              </>
            ) : (
              <>
                <EyeOff size={16} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground">私密 — 仅自己可见</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette size={18} className="text-info" />
            外观
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <button className="flex-1 p-4 rounded-lg border-2 border-amber bg-card flex flex-col items-center gap-2 transition-all">
              <div className="w-8 h-8 rounded-full bg-card border-2 border-amber" />
              <span className="text-xs font-medium text-foreground">深色模式</span>
              <span className="text-[10px] text-muted-foreground">当前主题</span>
            </button>
            <button className="flex-1 p-4 rounded-lg border border-border bg-card flex flex-col items-center gap-2 opacity-50 cursor-not-allowed transition-all">
              <div className="w-8 h-8 rounded-full bg-foreground" />
              <span className="text-xs font-medium text-foreground">浅色模式</span>
              <span className="text-[10px] text-muted-foreground">即将推出</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive">危险区域</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">清除所有数据</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                删除所有技能、目标和成就数据，此操作不可撤销
              </p>
            </div>
            <Button variant="destructive" size="sm" onClick={handleResetData}>
              清除数据
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
