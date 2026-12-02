import type { ApplicationDay } from '@/domain/entities/ApplicationDay'

export interface ApplicationsRepository {
  listDays(range: { from?: string; to?: string }): Promise<ApplicationDay[]>
  addToDay(day: string, amount: number): Promise<ApplicationDay>
  setDay(day: string, count: number): Promise<ApplicationDay>
  removeDay(day: string): Promise<void>
}
