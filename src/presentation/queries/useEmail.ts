import { useMutation, useQuery } from '@tanstack/react-query'
import { useDeps } from '@/app/DepsProvider'
import { sendEmail } from '@/application/use-cases/sendEmail'
import type { EmailRequest } from '@/domain/entities/Chat'
import { keys } from './keys'

export function useEmailCapabilities() {
  const { email } = useDeps()
  return useQuery({ queryKey: keys.email.capabilities, queryFn: () => email.capabilities(), staleTime: 60_000 })
}

export function useCreateEmailDraft() {
  const { email } = useDeps()
  return useMutation({ mutationFn: (request: EmailRequest) => email.createDraft(request) })
}

export function useSendEmail() {
  const { email } = useDeps()
  return useMutation({
    mutationFn: ({ request, idempotencyKey }: { request: EmailRequest; idempotencyKey: string }) =>
      sendEmail(email, request, idempotencyKey),
  })
}
