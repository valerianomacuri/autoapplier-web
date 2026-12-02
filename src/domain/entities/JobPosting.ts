import type { Modality } from '../enums'

export interface Salary {
  min: number | null
  max: number | null
  currency: string | null
  period: string | null
  raw: string | null
}

export interface JobPosting {
  id: string
  company: string
  position: string
  technologies: string[]
  modality: Modality
  location: string | null
  seniority: string | null
  salary: Salary | null
  contactEmail: string | null
  url: string | null
  rawDescription: string
  createdAt: string
  updatedAt: string
}

export type JobPostingInput = Omit<JobPosting, 'id' | 'createdAt' | 'updatedAt'>
