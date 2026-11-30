import type { RpdpQuote } from './rpdp-registration'

export const academyInterests = {
  academy: { en: 'The Robot Age Academy updates', es: 'Novedades de The Robot Age Academy' },
  rpdp: { en: 'Robot Experience Design Practitioner (RXDP) cohort interest list', es: 'Lista de interés de la primera cohorte de RXDP (Diseño de experiencias con robots)' },
  rdp: { en: 'Robot Deployment Practitioner (RDP) launch updates', es: 'Novedades del lanzamiento de Robot Deployment Practitioner (RDP)' },
} as const

export type AcademyInterest = keyof typeof academyInterests
export type WaitlistState = { success: boolean; error?: string; quote?: RpdpQuote }

export function parseAcademyInterest(value: FormDataEntryValue | null): AcademyInterest | undefined {
  if (value === null) return 'academy'
  return typeof value === 'string' && Object.hasOwn(academyInterests, value)
    ? value as AcademyInterest : undefined
}
