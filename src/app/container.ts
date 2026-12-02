// Composition root: instancia los repositorios de infrastructure y los expone como `deps`.
import type { AdminRepository } from '@/application/ports/AdminRepository'
import type { ApplicationsRepository } from '@/application/ports/ApplicationsRepository'
import type { AuthGateway } from '@/application/ports/AuthGateway'
import type { ChatGateway } from '@/application/ports/ChatGateway'
import type { DashboardRepository } from '@/application/ports/DashboardRepository'
import type { EmailGateway } from '@/application/ports/EmailGateway'
import type { InterviewsRepository } from '@/application/ports/InterviewsRepository'
import type { JobsRepository } from '@/application/ports/JobsRepository'
import type { KnowledgeRepository } from '@/application/ports/KnowledgeRepository'
import { createHttpClient, type HttpClient } from '@/infrastructure/http/httpClient'
import { createTokenStore } from '@/infrastructure/http/tokenStore'
import { createAdminRepository } from '@/infrastructure/repositories/HttpAdminRepository'
import { createApplicationsRepository } from '@/infrastructure/repositories/HttpApplicationsRepository'
import { createAuthGateway, createSessionExpiry } from '@/infrastructure/repositories/HttpAuthGateway'
import { createChatGateway } from '@/infrastructure/repositories/HttpChatGateway'
import { createDashboardRepository } from '@/infrastructure/repositories/HttpDashboardRepository'
import { createEmailGateway } from '@/infrastructure/repositories/HttpEmailGateway'
import { createInterviewsRepository } from '@/infrastructure/repositories/HttpInterviewsRepository'
import { createJobsRepository } from '@/infrastructure/repositories/HttpJobsRepository'
import { createKnowledgeRepository } from '@/infrastructure/repositories/HttpKnowledgeRepository'

export interface Deps {
  readonly auth: AuthGateway
  readonly jobs: JobsRepository
  readonly applications: ApplicationsRepository
  readonly interviews: InterviewsRepository
  readonly dashboard: DashboardRepository
  readonly knowledge: KnowledgeRepository
  readonly chat: ChatGateway
  readonly email: EmailGateway
  readonly admin: AdminRepository
  /** Cliente HTTP compartido; los repositorios se construyen sobre él. */
  readonly http: HttpClient
}

export function createContainer(): Deps {
  const tokenStore = createTokenStore()
  const expiry = createSessionExpiry()
  // eslint-disable-next-line prefer-const -- referencia tardía: el cliente necesita el gateway para refrescar
  let auth: AuthGateway
  const http = createHttpClient({
    baseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1',
    tokenStore,
    refreshToken: async () => (await auth.refresh()).accessToken,
    onSessionExpired: expiry.emit,
  })
  auth = createAuthGateway(http, tokenStore, expiry)
  return {
    auth,
    http,
    jobs: createJobsRepository(http),
    applications: createApplicationsRepository(http),
    interviews: createInterviewsRepository(http),
    dashboard: createDashboardRepository(http),
    knowledge: createKnowledgeRepository(http),
    chat: createChatGateway(http),
    email: createEmailGateway(http),
    admin: createAdminRepository(http),
  }
}

export const deps: Deps = createContainer()
