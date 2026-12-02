import { errorMessage } from '@/domain/apiErrorMessages'
import { useNavigate } from 'react-router'
import { Link } from 'react-router'
import { useToast } from '@/presentation/components/ui/Toast'
import { useCreateConversation } from '@/presentation/queries/useConversations'
import { useDocuments } from '@/presentation/queries/useDocuments'
import { Composer } from './Composer'

/** Ruta `/`: crea la conversación al enviar y navega a `/c/:id` pasando el primer mensaje. */
export function NewChatView() {
  const navigate = useNavigate()
  const toast = useToast()
  const create = useCreateConversation()
  const docs = useDocuments()
  const noReadyDocs = docs.isSuccess && !docs.data.some((d) => d.status === 'ready')

  const onSend = async (text: string) => {
    try {
      const conversation = await create.mutateAsync()
      navigate(`/c/${conversation.id}`, { replace: true, state: { initialMessage: text } })
    } catch (e) {
      toast(errorMessage(e))
    }
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col items-center justify-center gap-6 px-4 pb-16">
      <h2 className="text-center text-2xl font-semibold sm:text-3xl">¿A qué posición aplicamos hoy?</h2>
      <Composer running={create.isPending} onSend={onSend} onStop={() => {}} autoFocus />
      <p className="text-center text-sm text-text-muted">
        Pega una job description para generar tu email de aplicación, o pega preguntas de entrevista escritas.
      </p>
      {noReadyDocs && (
        <p className="rounded-xl bg-surface-2 px-4 py-2 text-center text-sm">
          <Link to="/documents" className="underline">
            Sube tu CV para respuestas personalizadas
          </Link>
        </p>
      )}
    </div>
  )
}
