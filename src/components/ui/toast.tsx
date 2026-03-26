import { useEffect, useState, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

let toastListeners: ((toast: Toast) => void)[] = []

export function toast(message: string, type: Toast['type'] = 'success') {
  const t: Toast = { id: Date.now().toString(), message, type }
  toastListeners.forEach((listener) => listener(t))
}

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: AlertCircle,
}

const colorClasses = {
  success: 'border-success/30 text-success',
  error: 'border-destructive/30 text-destructive',
  info: 'border-info/30 text-info',
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((toast: Toast) => {
    setToasts((prev) => [...prev, toast])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id))
    }, 3000)
  }, [])

  useEffect(() => {
    toastListeners.push(addToast)
    return () => {
      toastListeners = toastListeners.filter((l) => l !== addToast)
    }
  }, [addToast])

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => {
        const Icon = icons[t.type]
        return (
          <div
            key={t.id}
            className={cn(
              "glass-card flex items-center gap-3 px-4 py-3 min-w-[280px] animate-fade-in",
              colorClasses[t.type]
            )}
          >
            <Icon size={18} />
            <span className="flex-1 text-sm text-foreground">{t.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((tt) => tt.id !== t.id))}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
