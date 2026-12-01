import type { DocumentKind, DocumentStatus, InterviewType, Modality, Role } from './enums'

export const roleLabels: Record<Role, string> = { user: 'Usuario', admin: 'Administrador' }

export const modalityLabels: Record<Modality, string> = {
  remote: 'Remoto',
  hybrid: 'Híbrido',
  onsite: 'Presencial',
  unknown: 'No especificado',
}

export const interviewTypeLabels: Record<InterviewType, string> = {
  hr: 'HR',
  technical_theory: 'Teórica técnica',
  live_coding: 'Live coding',
  take_home_defense: 'Defensa de take-home challenge',
  system_design: 'System design',
  algorithms: 'Algoritmos',
  cultural: 'Cultural',
}

export const documentKindLabels: Record<DocumentKind, string> = {
  cv: 'CV',
  projects: 'Proyectos',
  experience: 'Experiencia',
  other: 'Otro',
}

export const documentStatusLabels: Record<DocumentStatus, string> = {
  pending: 'Pendiente',
  processing: 'Procesando',
  ready: 'Listo',
  failed: 'Error',
}
