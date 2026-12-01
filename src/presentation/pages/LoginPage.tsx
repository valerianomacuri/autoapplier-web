import { useState } from 'react'
import { Navigate } from 'react-router'
import { useDeps } from '@/app/DepsProvider'
import { Button } from '@/presentation/components/ui/Button'
import { Spinner } from '@/presentation/components/ui/Spinner'
import { useAuth } from '@/presentation/hooks/useAuth'

export function LoginPage() {
  const { auth } = useDeps()
  const { status } = useAuth()
  const [redirecting, setRedirecting] = useState(false)

  if (status === 'loading') {
    return (
      <div className="flex h-full items-center justify-center bg-surface">
        <Spinner label="Verificando sesión" />
      </div>
    )
  }
  if (status === 'authenticated') return <Navigate to="/" replace />

  const onLogin = () => {
    setRedirecting(true)
    window.location.href = auth.googleLoginUrl()
  }

  return (
    <div className="flex h-full items-center justify-center bg-surface p-4 text-text">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Auto-Applier</h1>
          <p className="text-sm text-text-muted">Inicia sesión para continuar.</p>
        </div>
        <Button onClick={onLogin} disabled={redirecting} className="w-full py-3">
          {redirecting ? <Spinner label="Redirigiendo a Google" /> : null}
          Continuar con Google
        </Button>
      </div>
    </div>
  )
}
