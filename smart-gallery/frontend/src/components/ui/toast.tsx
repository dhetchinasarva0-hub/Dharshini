import React, { createContext, useContext, useState, useCallback } from 'react'
import { cn } from '../../utils/cn'

interface Toast {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'destructive' | 'success'
  duration?: number
}

interface ToastContextType {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast = { ...toast, id }
    setToasts(prev => [...prev, newToast])

    if (toast.duration !== 0) {
      setTimeout(() => {
        removeToast(id)
      }, toast.duration || 5000)
    }
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  )
}

function ToastContainer() {
  const { toasts, removeToast } = useToast()

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  )
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const variantStyles = {
    default: 'bg-gray-800 border-gray-600',
    destructive: 'bg-red-800 border-red-600',
    success: 'bg-green-800 border-green-600',
  }

  return (
    <div className={cn(
      'max-w-sm rounded-lg border p-4 shadow-lg animate-slide-up',
      variantStyles[toast.variant || 'default']
    )}>
      {toast.title && (
        <div className="font-semibold text-white">{toast.title}</div>
      )}
      {toast.description && (
        <div className="text-sm text-gray-300">{toast.description}</div>
      )}
      <button
        onClick={() => onRemove(toast.id)}
        className="absolute top-2 right-2 text-gray-400 hover:text-white"
      >
        ×
      </button>
    </div>
  )
}

export function Toaster() {
  return <ToastProvider><div /></ToastProvider>
}
