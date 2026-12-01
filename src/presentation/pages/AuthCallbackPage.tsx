import { AlertCircle } from 'lucide-react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { Spinner } from '@/presentation/components/ui/Spinner'
import { useAuth } from '@/presentation/hooks/useAuth'

function ErrorView({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center bg-surface p-4 text-text">
      <div className="w-full max-w-sm space-y-4 text-center">
        <AlertCircle aria-hidden className="mx-auto size-8 text-danger" />
        <p role="alert" className="text-sm">
          {message}
        </p>
        <Link to="/login" className="inline-block rounded-lg bg-surface-2 px-3 py-2 text-sm font-medium hover:opacity-80">
          Volver a iniciar sesión
        </Link>
      </div>
    </div>
  )
}

// El AuthProvider ya hace el refresh al cargar la app; aquí solo esperamos su resultado.
export function AuthCallbackPage() {
  const [params] = useSearchParams()
  const { status } = useAuth()
  const error = params.get('error')

  if (error) return <ErrorView message={`No se pudo iniciar sesión (${error}).`} />
  if (status === 'authenticated') return <Navigate to="/" replace />
  if (status === 'anonymous') return <ErrorView message="No se pudo iniciar sesión. Inténtalo de nuevo." />
  return (
    <div className="flex h-full items-center justify-center bg-surface">
      <Spinner label="Procesando inicio de sesión" />
    </div>
  )
}
