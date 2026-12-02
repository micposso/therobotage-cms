export const rpdpProgram = {
  name: 'Robot Experience Design Practitioner',
  program: 'RXDP',
  registrationProgram: 'RPDP', // Preserve existing offers and learner identifiers.
  version: '1.0',
  cohort: '2027-02',
  targetStart: 'February 2027',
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
    "title": "Robot Experience Design and Product Thinking",
    "description": "Define a scoped robot experience around people, tasks, and context.",
    "topics": "Product requirements, stakeholder needs, HRI foundations, success criteria, and the six RXD dimensions.",
    "tools": "Figma/FigJam and the RXD framework.",
    "deliverable": "Product brief, stakeholder map, and initial cultural-context assumptions."
  },
  {
    "title": "Embodiment, Behavior, and Communication",
    "description": "Assemble and modify a prepared modular robot kit, then specify understandable behavior.",
    "topics": "Robot form, movement, intent, voice, delivery, personality, and limits of anthropomorphism.",
    "tools": "Hands-on Blender modular kit assembly and modification; core ElevenLabs voice and delivery prototyping.",
    "deliverable": "Modified robot kit, initial voice samples, and behavior storyboard; individual milestone review 1."
  },
  {
    "title": "Interaction States and Shared Spaces",
    "description": "Connect physical presence to interfaces and interaction flows.",
    "topics": "State transitions, approach distance, spatial cues, interruption, nonverbal signals, and human control.",
    "tools": "Figma/FigJam interaction states and interfaces; Blender scene composition.",
    "deliverable": "Interaction state model, spatial journey, and interface prototype."
  },
  {
    "title": "Culturally Aware and Accessible Behavior",
    "description": "Turn contextual research into behavior alternatives that can be assessed.",
    "topics": "Language preferences, formality, personal space, gesture interpretation, accessibility, consent, and variation within communities; avoid demographic stereotypes.",
    "tools": "RXD Cultural Behavior Canvas, Figma/FigJam, and ElevenLabs voice and delivery variants.",
    "deliverable": "Cultural Behavior Canvas across all six RXD dimensions, accessible alternatives, and justified behavior variants; individual milestone review 2."
  },
  {
    "title": "Governance, Privacy, and Human Oversight",
    "description": "Translate risks and responsibilities into design requirements.",
    "topics": "Data minimization, transparency, consent, safety boundaries, accessibility, accountability, and regulatory applicability.",
    "tools": "Governance and risk templates; Figma/FigJam requirements and oversight flows.",
    "deliverable": "Risk register, consent and oversight requirements, and evaluation boundaries."
  },
  {
    "title": "Failure, Uncertainty, and Recovery",
    "description": "Specify how people regain control when the robot cannot continue.",
    "topics": "Blocked paths, misunderstood requests, connectivity loss, culturally appropriate apologies, escalation, and recovery alternatives.",
    "tools": "Figma/FigJam recovery flows and ElevenLabs recovery delivery prototypes.",
    "deliverable": "Two failure scenarios, accessible recovery alternatives, and human handoff; individual milestone review 3."
  },
  {
    "title": "Guided Simulation and Formative Evaluation",
    "description": "Analyze scenarios and test a controlled interaction prototype.",
    "topics": "Instructor-led scenario analysis, Wizard-of-Oz testing, comprehension, task success, cultural assumptions, and evidence limitations.",
    "tools": "NVIDIA Isaac Sim guided instructor demonstrations; Figma and ElevenLabs controlled prototypes; curated appropriately licensed Hugging Face assets.",
    "deliverable": "Evaluation plan, documented observations where testing occurs, revisions, and qualitative RXD review; separate plans from findings."
  },
  {
    "title": "Capstone, Product Rationale, and Portfolio",
    "description": "Present a coherent robot experience design case study for assessment.",
    "topics": "Product decisions, behavior alternatives, governance, evaluation evidence, limitations, and portfolio storytelling.",
    "tools": "Figma/FigJam, Blender outputs, ElevenLabs voice samples, and RXD Cultural Behavior Canvas.",
    "deliverable": "Final Robot Experience Design Case Study and presentation, including cultural behavior rationale and evaluation limitations."
  }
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
    abbr: rpdpProgram.program, slug: 'rxdp', name: rpdpProgram.name,
    title: 'Robot Experience Design Practitioner', status: 'Coming Soon' as const,
    description: 'Build a reviewed robot experience design case study through live instruction, individual feedback, culturally aware behavior, governance, and failure and recovery design.',
    audience: 'Working UX and product designers, interaction designers, and UX researchers. Product managers and design students are also eligible.',
    overview: 'Complete a reviewed robot experience design case study for your portfolio.',
    topics: 'Human-robot interaction, robot behavior, inclusive design, regulation and safety, failure recovery, simulation, RXD evaluation, and product strategy.',
    format: rpdpProgram.format, duration: `${rpdpProgram.weeks} weeks · ${rpdpLearningHours} hours · ${rpdpProgram.targetStart}`,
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
