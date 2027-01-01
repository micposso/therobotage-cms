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
  paidPlaces: 11,
  fellowshipPlaces: 5,
  milestoneWeeks: [2, 4, 6],
} as const

export const rpdpLiveHours = rpdpProgram.weeks * rpdpProgram.weeklyLiveHours
export const rpdpIndependentHours = rpdpProgram.weeks * rpdpProgram.weeklyIndependentHours
export const rpdpLearningHours = rpdpLiveHours + rpdpIndependentHours

export const rpdpModules = [
  {
    title: "Product opportunity and robot experience design",
    description: "Choose a person, a task and a setting for the case study you’ll develop over eight weeks. Map how that person completes the task today and identify where a robot could help or get in the way. Use your map to decide when a person should take over and how you’ll measure whether the experience improves.",
    topics: "Map the task, identify operating constraints and decide when a person should take over.",
    tools: "FigJam or Figma and TheRobotAge RXD Framework.",
    deliverable: "Product brief and initial experience map.",
  },
  {
    title: "Robot behavior, voice, and communication",
    description: "Pick a moment from your map when someone needs to know what the robot will do next. Write two short messages, pair them with visual cues and compare how the timing and tone change their meaning. Specify what the person should understand about the robot’s limits and what they can do next.",
    topics: "Pair visual signals with voice and compare the timing and delivery of two messages in context.",
    tools: "ElevenLabs, Figma and RXD.",
    deliverable: "Behavior specification and contextual voice samples.",
  },
  {
    title: "Robot form, modules, and spatial interaction",
    description: "Build a 3D concept from prepared parts and place it in the setting you chose. Imagine approaching the robot from different directions. Can you see the signal you designed last week? Adjust the position of a component and use a storyboard to show how that choice helps someone complete the task.",
    topics: "Assemble the prepared modular kit and position an element that helps someone understand or complete the task.",
    tools: "Blender, curated Hugging Face assets and Figma.",
    deliverable: "3D concept and spatial storyboard.",
  },
  {
    title: "Culturally aware and accessible behavior",
    description: "Revisit an interaction that depends on language, personal space or a social convention. Identify which expectations you have evidence for and which you’ve assumed. Prototype alternative ways for the robot to respond and give the person an accessible way to choose what works for them.",
    topics: "Record evidence and assumptions, prototype alternative behaviors and give the individual an accessible way to choose.",
    tools: "RXD Cultural Behavior Canvas, ElevenLabs and Figma, with existing Blender scenes as relevant.",
    deliverable: "Evidence-informed behavior alternatives integrated into the case study.",
  },
  {
    title: "Policy, ethics, and governance",
    description: "Trace what information the robot would need to complete your task, who could use it and who would oversee the interaction. Research the policy questions that apply where and when you propose to use the robot. Turn one concern into a product requirement and document who should respond if something goes wrong.",
    topics: "Translate concerns about privacy, data use, oversight, accountability and escalation into product requirements. This is an educational analysis.",
    tools: "Policy Watch and provided assessment templates.",
    deliverable: "Product requirements and a documented risk and governance assessment.",
  },
  {
    title: "Failure, recovery, and human handoffs",
    description: "Walk through two ways the interaction could break down, such as a blocked route or a misunderstood instruction. For each, design what the robot should say or show so the person knows what happened and how to proceed. Sketch the point where the robot should stop trying and offer human help.",
    topics: "Reuse project scenes to design explanations, repair messages and a handoff to a person.",
    tools: "Figma, ElevenLabs, RXD and existing scenes.",
    deliverable: "Failure and recovery flows for at least two situations.",
  },
  {
    title: "Scenario evaluation and revision",
    description: "Compare a routine task with a failure scenario in guided simulation demonstrations. Where feasible, invite intended users to try your prototype and observe how they respond. Separate what the simulation was scripted to do from what people actually did, then revise one behavior and explain what still needs testing.",
    topics: "Separate scripted or simulated behavior, participant observations and untested hypotheses. Record limitations and revise a behavior decision.",
    tools: "Guided NVIDIA Isaac Sim demonstrations, interaction prototypes, observation templates and RXD.",
    deliverable: "Findings, limitations and a revised prototype.",
  },
  {
    title: "Product rationale and portfolio presentation",
    description: "Build your portfolio presentation around a design decision that changed during the project. Show the original problem, the options you considered and the evidence that led you to revise the prototype. Present the before and after, explain the tradeoffs and return to your first week’s measures of success to discuss what you can conclude.",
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
