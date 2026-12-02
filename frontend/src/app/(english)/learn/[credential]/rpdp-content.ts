export const rpdpCopy = {
  title: 'Design how people interact with robots.',
  intro: 'An eight-week assessed certificate program from TheRobotAge. Design, prototype, and test how a robot communicates with people and helps them recover when something goes wrong.',
  audienceTitle: 'Who should enroll?',
  audienceRoles: ['UX designers', 'Product designers', 'Interaction designers', 'UX researchers', 'Product managers', 'Design students'],
  experience: 'Basic familiarity with design, research, or product work is helpful. The program introduces robotics concepts and builds on existing UX fundamentals.',
  programApproach: 'Over eight weeks, you’ll choose one task for a robot and design how it shows people what it will do next, when it needs help, and how they can take over. You’ll test those interactions in a prototype and use what you learn to build a portfolio case study.',
  instructor: {
    heading: 'Michael Posso',
    title: 'Founder, TheRobotAge',
    bio: [
      'Michael Posso is a product engineer, designer, and educator with more than 10 years of teaching experience. He has taught UX, web development, and technology courses at FIT and New York Institute of Technology. His work connects product design, accessibility, AI, and human-robot interaction. In RXDP, he teaches the live sessions, reviews three individual milestones, and assesses the final case study.',
    ],
  },
  feedback: 'Michael Posso teaches the live sessions, provides three asynchronous individual milestone reviews around Weeks {weeks}, and assesses the final project in Week {final}.',
  delivery: 'Participation, recording, and makeup details will be provided before paid enrollment.',
  skillsTitle: 'What you will learn',
  skillsIntro: 'How can someone tell what a robot will do next? You’ll prototype the movements, signals, and feedback that make its behavior clear, then test how people respond when an interaction goes wrong.',
  skills: [
    [
      'Human-robot interaction fundamentals',
      'Identify what people need and what a robot can reliably do in context.'
    ],
    [
      'Robot behavior and communication',
      'Specify voice, movement, and feedback that make robot intent clear.'
    ],
    [
      'Physical, digital, and spatial design',
      'Connect interfaces, movements, and interactions across shared environments.'
    ],
    [
      'Culturally aware and accessible behavior design',
      'Use an RXD Cultural Behavior Canvas to justify and assess behavior alternatives across all six RXD dimensions, without treating culture as a fixed demographic rule.'
    ],
    [
      'Regulation, privacy, ethics, and safety',
      'Identify relevant constraints and translate them into design requirements.'
    ],
    [
      'Failure and recovery design',
      'Plan for uncertainty, interruptions, and handoffs to people.'
    ],
    [
      'Prototyping, simulation, and evaluation',
      'Test embodied interactions and document what you observed in a controlled setting.'
    ],
    [
      'Robotics product strategy',
      'Define product requirements, MVP priorities, adoption considerations, and success metrics.'
    ],
    [
      'RXD-based product evaluation',
      'Use the six RXD dimensions for a qualitative design review and prioritize improvements. Current RXD scoring protocols are drafts; no validated robot scores are awarded.'
    ]
  ],
  capstoneTitle: 'Build a robot experience design case study for your portfolio.',
  capstone: 'Choose one scoped project from the application areas below. Build one connected case study around a primary robot task, a defined environment, and a specific audience.',
  tracks: [
    [
      'Social Robotics and Companionship',
      'Design a multilingual companion, educational assistant, receptionist, or other social robot experience.'
    ],
    [
      'Commercial and Service Robotics',
      'Design interactions for robots in buildings, offices, hotels, stores, or other shared spaces.'
    ],
    [
      'Humanoid Robotics and Embodied AI',
      'Design interactions involving movement, gaze, gestures, voice, physical presence, and handoffs to people.'
    ],
    [
      'Robotics Product Interfaces and Operations',
      'Design interfaces for supervising, configuring, supporting, or interacting with robotics products.'
    ]
  ],
  finalDeliverables: [
    'Product opportunity and research brief',
    'Interaction and robot behavior specification',
    'RXD Cultural Behavior Canvas and accessible behavior alternatives',
    'Regulatory and risk considerations',
    'Simulated or controlled interaction prototype',
    'Evaluation plan, documented observations, and qualitative RXD review',
    'Final portfolio case study and presentation'
  ],
  capstoneRequirements: 'Show how the robot communicates its state and intent, offers an inclusive interaction alternative, and handles a failure or interruption. Include a handoff to a person where appropriate. Evaluate the design in a controlled setting and document what you revised.',
  hardware: 'You can complete the project without building, buying, or programming a physical robot.',
  prototype: 'Use Figma/FigJam for product requirements, interaction states, interfaces, and recovery flows. Assemble and modify a prepared modular robot kit in Blender, and use ElevenLabs for core hands-on voice and delivery prototyping.',
  simulator: 'NVIDIA Isaac Sim is used for guided instructor demonstrations and scenario analysis. Individual GPU access, independent simulator setup, and robot programming are not included. Hugging Face provides curated, appropriately licensed assets. Required accounts, access, and any costs will be confirmed before paid enrollment; tool use does not imply a partnership.',
  careerTitle: 'Where can robot experience design skills apply?',
  careers: [
    [
      'Robotics UX and Interaction Design',
      'Design robot behavior, feedback, and interactions across physical and digital touchpoints. Related roles include Robotics UX Designer and Interaction Designer.'
    ],
    [
      'Robotics Product Management',
      'Turn user needs and technical capabilities into product requirements and measurable outcomes. Related roles include Product Manager and Robotics Product Manager.'
    ],
    [
      'Human-Robot Interaction Research',
      'Study how people understand and use robots in physical and simulated environments. Related roles include UX Researcher and Human Factors Researcher.'
    ],
    [
      'Human-Centered AI and Embodied Experience Design',
      'Design understandable multimodal interactions for physical systems powered by AI. Related roles include AI Experience Designer and Conversational Designer.'
    ],
    [
      'Robotics Service Design and Deployment Experience',
      'Design onboarding, communication, and support around robots in service. Related roles include Service Designer and Robotics Adoption Specialist.'
    ]
  ],
  credentialTitle: 'What will you earn?',
  credential: 'Participants who meet the program requirements earn the Robot Experience Design Practitioner (RXDP) certificate from TheRobotAge.',
  disclaimer: 'Credentials recognize completion of educational requirements. They are not government licenses, regulated safety certifications, accredited academic degrees, or authorization to operate robots.',
  assessment: [
    'Product discovery and strategy',
    'Robot interaction, culturally aware behavior, and inclusive design',
    'Prototype and evaluation',
    'Regulation, risk, and recovery design',
    'Portfolio case study and presentation'
  ],
  completion: [
    'Submit all required capstone components.',
    'Achieve at least 75/100 overall.',
    'Demonstrate the primary task, state and intent communication, an inclusive alternative, and failure and recovery behavior.',
    'Document relevant risks, cultural assumptions, behavior alternatives, and evaluation limitations across all six RXD dimensions.',
    'Clearly distinguish simulated behavior from observed findings.',
    'One resubmission is permitted within 14 days of receiving final assessment feedback.',
  ],
} as const
