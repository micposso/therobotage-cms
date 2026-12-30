export const rpdpProgram = {
  name: 'Robot Experience Design Practitioner',
  program: 'RPDP', // Stable enrollment record key.
  abbreviation: 'RXDP',
  version: '1.0',
  cohort: '2027-02',
  startDate: '2027-02-09',
  startLabel: 'February 9, 2027',
  calendar: 'February 9, 16, 23 and March 2, 9, 16, 23, 30, 2027',
  classTime: 'Eight live classes on Tuesdays, 7:30–10 p.m. ET',
  weeks: 8,
  weeklyLiveHours: 2.5,
  weeklyIndependentHours: 2,
  format: 'Live online',
  capacity: 16,
  studentPlaces: 4,
  milestoneWeeks: [2, 4, 6],
} as const

export const rpdpLiveHours = rpdpProgram.weeks * rpdpProgram.weeklyLiveHours
export const rpdpIndependentHours = rpdpProgram.weeks * rpdpProgram.weeklyIndependentHours
export const rpdpLearningHours = rpdpLiveHours + rpdpIndependentHours

export const rpdpModules = [
  {
    title: "Product opportunity and robot experience design",
    description: "Define the user, task, environment, value proposition and first measures of success.",
    topics: "Map the task, identify operating constraints and decide when a person should take over.",
    tools: "FigJam or Figma and TheRobotAge RXD Framework.",
    deliverable: "Product brief and initial experience map.",
  },
  {
    title: "Robot behavior, voice, and communication",
    description: "Make the robot’s state, intent and limitations understandable.",
    topics: "Pair visual signals with voice and compare the timing and delivery of two messages in context.",
    tools: "ElevenLabs, Figma and RXD.",
    deliverable: "Behavior specification and contextual voice samples.",
  },
  {
    title: "Robot form, modules, and spatial interaction",
    description: "Connect the physical concept to the task and the space people share with the robot.",
    topics: "Assemble the prepared modular kit and position an element that helps someone understand or complete the task.",
    tools: "Blender, curated Hugging Face assets and Figma.",
    deliverable: "3D concept and spatial storyboard.",
  },
  {
    title: "Culturally aware and accessible behavior",
    description: "Investigate how language, social expectations, context and personal preferences shape an interaction.",
    topics: "Record evidence and assumptions, prototype alternative behaviors and give the individual an accessible way to choose.",
    tools: "RXD Cultural Behavior Canvas, ElevenLabs and Figma, with existing Blender scenes as relevant.",
    deliverable: "Evidence-informed behavior alternatives integrated into the case study.",
  },
  {
    title: "Policy, ethics, and governance",
    description: "Identify policy and regulatory questions for the jurisdiction and date of the proposed use.",
    topics: "Translate concerns about privacy, data use, oversight, accountability and escalation into product requirements. This is an educational analysis.",
    tools: "Policy Watch and provided assessment templates.",
    deliverable: "Product requirements and a documented risk and governance assessment.",
  },
  {
    title: "Failure, recovery, and human handoffs",
    description: "Help people understand what to do when the task is blocked or a message is misunderstood.",
    topics: "Reuse project scenes to design explanations, repair messages and a handoff to a person.",
    tools: "Figma, ElevenLabs, RXD and existing scenes.",
    deliverable: "Failure and recovery flows for at least two situations.",
  },
  {
    title: "Scenario evaluation and revision",
    description: "Examine prepared normal-task and failure scenarios and evaluate your prototype with intended users where feasible.",
    topics: "Separate scripted or simulated behavior, participant observations and untested hypotheses. Record limitations and revise a behavior decision.",
    tools: "Guided NVIDIA Isaac Sim demonstrations, interaction prototypes, observation templates and RXD.",
    deliverable: "Findings, limitations and a revised prototype.",
  },
  {
    title: "Product rationale and portfolio presentation",
    description: "Explain your requirements, tradeoffs, evidence and changes.",
    topics: "Connect the product brief to your prototypes, findings and revisions in one portfolio narrative.",
    tools: "Figma Slides or equivalent.",
    deliverable: "Final Robot Experience Design Case Study and presentation.",
  },
].map((module, i) => ({ ...module, number: String(i + 1).padStart(2, '0'), status: 'Coming Soon' as const }))

export interface CertModule {
  number: string
  title: string
  description: string
  status: 'Live' | 'Coming Soon'
}

export interface Certification {
  abbr: string
  slug: string
  name: string
  status: 'Live' | 'Coming Soon'
  description: string
  audience: string
  overview: string
  format: string
  duration: string
  modules: CertModule[]
  outcomes: string[]
}

export const academyPrograms = [
  {
    abbr: rpdpProgram.abbreviation, slug: 'rxdp', name: rpdpProgram.name,
    title: 'Robot Experience Design', status: 'Coming Soon' as const,
    description: 'Build a reviewed robot experience design case study through live instruction, individual feedback, inclusive design, and failure and recovery design.',
    audience: 'UX designers, product designers, interaction designers, UX researchers, product managers, product engineers, and design students with relevant foundational experience.',
    overview: 'Complete a reviewed robot experience design case study for your portfolio.',
    topics: 'Product strategy, culturally aware behavior, accessible interaction, governance, human handoffs, and formative evaluation.',
    format: rpdpProgram.format, duration: `${rpdpProgram.weeks} weeks · ${rpdpLearningHours} hours · Starts ${rpdpProgram.startLabel}`,
    capstone: 'Robot Experience Design Case Study',
    modules: rpdpModules,
    outcomes: ['Robot Experience Design Case Study'],
  },
  {
    abbr: 'RDP', slug: 'rdp', name: 'Robot Deployment Practitioner',
    title: 'Robot Deployment Practitioner', status: 'Coming Soon' as const,
    description: 'Learn how to prepare organizations for successful commercial robotics deployment. Evaluate operational readiness, workforce training, safety requirements, regulation, insurance, cultural fit, change management, adoption, and measurable business outcomes.',
    audience: 'Robotics companies, deployment teams, system integrators, operations managers, consultants, and organizational leaders.',
    overview: 'Prepare organizations for successful commercial robotics deployment through deployment planning, workforce readiness, operational governance, and measurable business outcomes.',
    topics: 'Deployment planning, readiness assessments, risk and safety, regulatory requirements, insurance and liability, employee onboarding, cultural adaptation, operational governance, and ROI.',
    format: 'Applied projects and assessments', duration: '4 weeks · 24 hours · Commercial launch January 2027',
    capstone: 'Robot Deployment Readiness Plan',
    modules: [
      'Commercial robotics ecosystem', 'Site and organizational readiness',
      'Safety, regulations, and insurance', 'Workforce and cultural adaptation',
      'Change management and onboarding', 'Fleet operations and governance',
      'Adoption and performance measurement', 'ROI and value realization',
    ].map((title, i) => ({ number: String(i + 1).padStart(2, '0'), title, description: '', status: 'Coming Soon' as const })),
    outcomes: ['Robot Deployment Readiness Plan'],
  },
]

// Active professional credentials. All public consumers use this catalog.
export const certifications: Certification[] = academyPrograms

export const programLinks = [
  { label: 'Robot Literacy', href: '/robot-literacy', summary: 'Understand robots through READ, RELATE, and COEXIST.', cta: 'Explore Robot Literacy' },
  { label: 'Live Robot Lab', href: '/live-robot-lab', summary: 'Experience real robots through guided, hands-on sessions for schools and organizations.', cta: 'Explore Live Robot Lab' },
  { label: 'Robot Experience Design Practitioner (RXDP)', href: '/learn/rxdp', summary: academyPrograms[0].description, cta: 'Explore RXDP Curriculum' },
  { label: 'Robot Deployment Practitioner (RDP)', href: '/learn/rdp', summary: academyPrograms[1].description, cta: 'Explore RDP Curriculum' },
]

// Retired marketing routes are retained as notices, never as active offers.
export const legacyCredentialSlugs = ['rep', 'rsp', 'rxr', 'hsp']
export function isLegacyCredential(slug: string): boolean {
  return legacyCredentialSlugs.includes(slug)
}
export function getCertificationBySlug(slug: string): Certification | undefined {
  return certifications.find((program) => program.slug === slug)
}
export function getAllCertificationSlugs(): string[] {
  return certifications.map((program) => program.slug)
}
