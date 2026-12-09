export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  organization: string;
  period: string;
  domain: 'Enterprise' | 'Real Estate';
  stack: string[];
  summary: string;
  highlights: string[];
  url?: string;
  urlLabel?: string;
  recognition?: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  company: string;
  location: string;
  role: string;
  summary: string;
  bullets: string[];
  stack: string[];
}

export interface SkillGroup {
  id: string;
  code: string;
  label: string;
  items: string[];
}

export interface CredentialItem {
  id: string;
  year: string;
  issuer: string;
  title: string;
  detail: string;
  category: 'Award' | 'Certification' | 'Education' | 'Volunteering';
}

export interface RulerTick {
  index: number;
  percent: number;
  label: string;
  sectionId?: string;
  sectionLabel?: string;
}

export const PROFILE = {
  name: 'Philip Jose',
  monogram: 'PJ — 26',
  nationality: 'Indian',
  location: 'Ernakulam, India',
  email: 'philipjosework@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/philip-jose-451752186/',
  phones: ['(+91) 7558029923', '(+91) 7306727713'],
  languages: 'English (C2 Listen/Write, C1 Read/Speak) · Malayalam',
  // Paste a Formspree URL (https://formspree.io/f/your-id) OR Web3Forms endpoint (https://api.web3forms.com/submit)
  formEndpoint: '',
  // Optional: only needed if using Web3Forms (free access key from https://web3forms.com/)
  web3FormsAccessKey: '',
  // Set this to the deployed Cloudflare Worker URL ending in /chat.
  aiAssistantEndpoint: '',
};

export const NAV_ITEMS = [
  { id: 'overview', code: '000', label: 'Start / Overview', short: 'START' },
  { id: 'work', code: '025', label: 'Selected Work', short: 'WORK' },
  { id: 'experience', code: '050', label: 'Experience', short: 'EXP' },
  { id: 'credentials', code: '075', label: 'Stack & Credentials', short: 'STACK' },
  { id: 'contact', code: '100', label: 'Contact', short: 'CONTACT' },
];

export const RULER_TICKS: RulerTick[] = Array.from({ length: 41 }, (_, i) => {
  const pct = Math.round((i / 40) * 100);
  const label = String(pct).padStart(3, '0');
  const anchorMap: Record<number, { sectionId: string; sectionLabel: string }> = {
    0: { sectionId: 'overview', sectionLabel: 'START' },
    10: { sectionId: 'work', sectionLabel: 'WORK' },
    20: { sectionId: 'experience', sectionLabel: 'EXP' },
    30: { sectionId: 'credentials', sectionLabel: 'STACK' },
    40: { sectionId: 'contact', sectionLabel: 'CONTACT' },
  };
  const anchor = anchorMap[i];
  return {
    index: i,
    percent: pct,
    label,
    sectionId: anchor?.sectionId,
    sectionLabel: anchor?.sectionLabel,
  };
});

export const PROJECT_FILTERS = ['All', '.NET Core', 'Angular', 'React', 'Enterprise', 'Real Estate'];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'first90',
    index: '01',
    title: 'First90 (Post-Onboarding)',
    organization: 'EY — Global Offices',
    period: '02/2026 – 04/2026',
    domain: 'Enterprise',
    stack: ['.NET Core', 'C#', 'Angular', 'SQL Server', 'Web API', 'Azure Functions'],
    summary:
      'Global post-onboarding milestone portal guiding new joiners from Week 1 through Month 3 across EY offices worldwide.',
    highlights: [
      'Built the First90 milestone checklist portal (Week 1 to Month 3) for new joiners across EY global offices.',
      'Automated milestone, reminder, and counselor-escalation emails for incomplete checklists.',
      'Delivered a counselor dashboard to track progress and flag delays, plus automated completion certificates.',
    ],
    recognition: 'Achiever Extraordinaire Award — EY GDS (10/2026)',
  },
  {
    id: 'digital-onboarding',
    index: '02',
    title: 'Digital Onboarding',
    organization: 'EY — Ernakulam, India',
    period: '12/2025 – Current',
    domain: 'Enterprise',
    stack: ['.NET Core', 'C#', 'Angular', 'SQL Server', 'Web API', 'Azure Functions'],
    summary:
      'Candidate onboarding platform handling sensitive personal, employment, finance, and compliance documentation with guided step-by-step progression.',
    highlights: [
      'Developed the candidate portal for personal, employment, finance, and document submission on an existing platform.',
      'Extended gamification features, including progress tracking and milestones that guide candidates step by step.',
      'Built secure .NET Web APIs for sensitive candidate and financial data, and resolved performance and usability bottlenecks.',
    ],
  },
  {
    id: 'the-agency',
    index: '03',
    title: 'The Agency',
    organization: 'Datafloat Technologies',
    period: '06/2025 – 08/2025',
    domain: 'Real Estate',
    stack: ['.NET Core', 'C#', 'React', 'SQL Server', 'Google Maps'],
    summary:
      'End-to-end real estate discovery platform delivered from kickoff to production launch across UI, APIs, and database on schedule.',
    highlights: [
      'Built The Agency real estate platform from kickoff to launch across UI, APIs, and database, delivered on schedule.',
      'Developed property search by address, ZIP code, location, and MLS number.',
      'Implemented interactive map-based search, plotting listed properties directly on Google Maps.',
    ],
    url: 'https://www.theagencyre.com',
    urlLabel: 'theagencyre.com',
  },
  {
    id: 'arc-realty',
    index: '04',
    title: 'ARC Realty Migration',
    organization: 'Datafloat Technologies',
    period: 'Datafloat Tenure',
    domain: 'Real Estate',
    stack: ['.NET Core', 'React', 'SQL Server', 'Web API', 'IIS'],
    summary:
      'Zero-downtime modernization of a multi-office Alabama brokerage platform from legacy .NET Framework to .NET Core and React.js.',
    highlights: [
      'Led the migration of arcrealtyco.com, a multi-office Alabama brokerage site, from .NET Framework to .NET Core and React.js.',
      'Rebuilt property listings, search, agent and office pages, and contact forms across frontend and backend.',
      'Migrated and validated listing data, tested for parity with the legacy site, and deployed with zero downtime.',
    ],
    url: 'https://www.arcrealtyco.com',
    urlLabel: 'arcrealtyco.com',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'ey',
    period: '12/2025 – Current',
    company: 'EY',
    location: 'Ernakulam, India',
    role: 'Associate Software Engineer',
    summary:
      'Building global Digital Onboarding and First90 Post-Onboarding solutions in .NET Core, C#, SQL Server, and Angular. Recognised with the Achiever Extraordinaire award (10/2026).',
    bullets: [
      'Built Digital Onboarding and Post-Onboarding solutions in .NET Core, C#, SQL Server and Angular.',
      'Delivered the First90 module, recognised with the Achiever Extraordinaire award (10/2026).',
      'Used GitHub Copilot to build Web API endpoints and UI components, reviewing and testing all output.',
    ],
    stack: ['.NET Core', 'C#', 'SQL Server', 'Angular', 'GitHub Copilot'],
  },
  {
    id: 'datafloat-lead',
    period: '06/2023 – 09/2025',
    company: 'Datafloat Technologies India Pvt Ltd',
    location: 'Ernakulam, India',
    role: 'Team Lead (Software Development)',
    summary:
      'Led 6 developers delivering .NET, C#, React.js, and SQL Server web applications, overseeing Web API integrations, IIS deployments, and performance tuning.',
    bullets: [
      'Led 6 developers delivering web applications in .NET, C#, React.js and SQL Server.',
      'Built .NET Web API integrations and IIS deployments, optimizing C# and SQL for faster response times.',
      'Used Claude Code to build Web API endpoints and React components, reviewing and testing all output.',
    ],
    stack: ['.NET', 'C#', 'React.js', 'SQL Server', 'IIS', 'Claude Code'],
  },
  {
    id: 'datafloat-se',
    period: '06/2021 – 05/2023',
    company: 'Datafloat Technologies India Pvt Ltd',
    location: 'Ernakulam, India',
    role: 'Software Engineer',
    summary:
      'Built real estate workflow applications in .NET, C#, and SQL Server with Angular and React.js front-end screens.',
    bullets: [
      'Built real estate workflow applications in .NET, C# and SQL Server.',
      'Developed Angular and React.js front-end screens connected to .NET Web API integrations.',
      'Optimized C# and SQL code to improve response times and application reliability.',
    ],
    stack: ['.NET', 'C#', 'SQL Server', 'Angular', 'React.js'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'backend',
    code: 'SYS / 01',
    label: 'Backend & Data',
    items: ['.NET', '.NET Core', 'C#', 'Web API', 'Entity Framework (EF) Core', 'LINQ', 'SQL'],
  },
  {
    id: 'frontend',
    code: 'UI / 02',
    label: 'Frontend',
    items: ['Angular / AngularJS', 'React.js', 'TypeScript', 'Responsive Web UI'],
  },
  {
    id: 'infra',
    code: 'OPS / 03',
    label: 'Infrastructure & Delivery',
    items: ['Azure DevOps', 'Azure Functions', 'GitHub', 'Software Infrastructure', 'Docker', 'IIS', 'Agile Methodologies'],
  },
  {
    id: 'ai',
    code: 'AI / 04',
    label: 'AI-Assisted Engineering',
    items: ['LLM API', 'GitHub Copilot', 'Claude Code', 'Generative AI'],
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'award-ey',
    year: '10/2026',
    category: 'Award',
    issuer: 'EY Global Delivery Services (EY GDS)',
    title: 'Achiever Extraordinaire',
    detail:
      'Recognised for contributions to the Digital Onboarding project and successful implementation of the First90 module, demonstrating strong ownership, adaptability, and quality delivery.',
  },
  {
    id: 'vol-stem',
    year: '10/2026',
    category: 'Volunteering',
    issuer: 'Science Beyond Sight · Ernakulam',
    title: 'Volunteer — Inclusive STEM Initiative',
    detail:
      'Supported blind students by creating Braille words and learning materials to make STEM education more accessible and inclusive.',
  },
  {
    id: 'cert-ms',
    year: '11/2025',
    category: 'Certification',
    issuer: 'Microsoft & LinkedIn',
    title: 'Career Essentials in Generative AI',
    detail: 'Covers how generative AI tools work, effective prompting, and responsible AI use to improve productivity.',
  },
  {
    id: 'cert-docker',
    year: '11/2025',
    category: 'Certification',
    issuer: 'Docker, Inc.',
    title: 'Docker Foundations Professional Certificate',
    detail: 'Covers building images and containers, writing Dockerfiles, and using Docker Compose for multi-container applications.',
  },
  {
    id: 'edu-mca',
    year: '2016 – 2021',
    category: 'Education',
    issuer: 'De Paul Institute of Science & Technology, Angamaly, Kochi, Kerala',
    title: 'Integrated MCA (EQF Level 7)',
    detail:
      'Comprehensive study of Computer Science and Applications: OOP, Data Structures & Algorithms, DBMS, Software Engineering, Web Application Development, Cloud Computing, and System Design.',
  },
];
