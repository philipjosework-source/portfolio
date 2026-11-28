import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { ScrollRail, readingAt, useScrollProgress } from "@/components/scroll-rail";
import portrait from "@/assets/philip-jose-head.webp.asset.json";
import {
  education,
  languages,
  profile,
  projects,
  recognition,
  skills,
  work,
} from "@/content/resume";

const title = "Philip Jose — Full Stack Engineer (.NET, Angular, React)";
const description =
  "Portfolio of Philip Jose, a full stack engineer with 5+ years in .NET Core, C#, SQL Server and Angular/React, with team lead experience.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const nav = [
  { href: "#work", label: "Work" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

const meta = "font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground";

function Section({
  id,
  index,
  label,
  children,
}: {
  id: string;
  index: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="grid scroll-mt-16 gap-8 border-t border-foreground/15 py-14 md:grid-cols-12 md:py-24"
    >
      <h2 className={`${meta} md:col-span-3`}>
        <span className="text-primary">{index}</span>
        <span className="mx-2">/</span>
        {label}
      </h2>
      <div className="min-w-0 md:col-span-9">{children}</div>
    </section>
  );
}

function Index() {
  const { progress, live } = useScrollProgress();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ScrollRail progress={progress} live={live} />

      <div className="mx-auto max-w-5xl px-6 lg:pl-32 lg:pr-10 xl:pl-10">
        <header className="sticky top-0 z-20 -mx-6 flex items-center justify-between gap-4 bg-background/90 px-6 py-4 backdrop-blur-sm">
          <a href="#top" className="font-display text-xl leading-none">
            Philip Jose
          </a>
          <nav aria-label="Sections" className="hidden items-center gap-6 sm:flex">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`${meta} transition-colors hover:text-primary`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <p className={`${meta} text-primary lg:hidden`} aria-hidden="true">
            {readingAt(progress)}
          </p>
        </header>

        <main id="top">
          <section className="pb-16 pt-16 md:pb-24 md:pt-28">
            <p className={meta}>
              {profile.role} <span className="mx-2 text-primary">/</span> {profile.location}
            </p>
            <h1 className="mt-8 font-display text-[clamp(2.75rem,8.5vw,6.5rem)] leading-[0.95] tracking-tight text-balance">
              <img
                src={portrait.url}
                alt="Pencil sketch portrait of Philip Jose in profile"
                width={480}
                height={528}
                fetchPriority="high"
                className="float-left -ml-[0.1em] mr-[0.14em] h-[1.9em] w-auto mix-blend-multiply"
              />
              Five years of .NET, C# and SQL, <em className="text-primary">database to interface.</em>
            </h1>
            <p className="mt-10 max-w-2xl text-lg leading-relaxed text-foreground/80">
              {profile.summary}
            </p>

            <dl className="mt-16 grid gap-x-8 gap-y-6 border-t border-foreground/15 pt-6 sm:grid-cols-2 md:grid-cols-4">
              {profile.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className={meta}>{fact.label}</dt>
                  <dd className="mt-2 text-sm leading-snug">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <Section id="work" index="01" label="Work">
            <ol className="space-y-14">
              {work.map((job) => (
                <li key={job.period} className="grid gap-3 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-8">
                  <p className={`${meta} pt-2`}>{job.period}</p>
                  <div>
                    <h3 className="font-display text-3xl leading-tight">{job.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {job.company} · {job.place}
                    </p>
                    <ul className="mt-5 space-y-2 text-[15px] leading-relaxed text-foreground/80">
                      {job.points.map((point) => (
                        <li key={point} className="grid grid-cols-[1.25rem_minmax(0,1fr)]">
                          <span className="text-primary" aria-hidden="true">
                            –
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="projects" index="02" label="Projects">
            <ol>
              {projects.map((project, i) => (
                <li
                  key={project.name}
                  className="border-b border-foreground/15 py-10 first:pt-0 last:border-b-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <h3 className="font-display text-4xl leading-none md:text-5xl">
                      <span className="mr-4 align-top font-mono text-[11px] tracking-[0.16em] text-primary">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {project.name}
                    </h3>
                    <p className={meta}>{project.period}</p>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{project.context}</p>
                  <ul className="mt-5 max-w-2xl space-y-2 text-[15px] leading-relaxed text-foreground/80">
                    {project.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  {project.link ? (
                    <a
                      href={project.link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={`${meta} mt-6 inline-block border-b border-primary pb-0.5 text-primary transition-colors hover:text-foreground`}
                    >
                      {project.link.label} ↗
                    </a>
                  ) : null}
                </li>
              ))}
            </ol>
          </Section>

          <Section id="skills" index="03" label="Skills">
            <ul className="flex flex-wrap gap-x-3 gap-y-1 font-display text-3xl leading-tight md:text-[2.75rem]">
              {skills.map((skill, i) => (
                <li key={skill} className="flex items-baseline gap-3">
                  {skill}
                  {i < skills.length - 1 ? (
                    <span className="font-sans text-xl text-primary" aria-hidden="true">
                      /
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="recognition" index="04" label="Recognition">
            <ul className="divide-y divide-foreground/15">
              {recognition.map((item) => (
                <li
                  key={item.title}
                  className="grid gap-2 py-6 first:pt-0 last:pb-0 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-8"
                >
                  <p className={meta}>
                    {item.date}
                    <br />
                    {item.kind}
                  </p>
                  <div>
                    <h3 className="text-lg font-medium leading-snug">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.by}</p>
                    <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-foreground/80">
                      {item.note}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="background" index="05" label="Background">
            <div className="grid gap-10 sm:grid-cols-2">
              <div>
                <p className={meta}>Education · {education.period}</p>
                <h3 className="mt-3 font-display text-3xl leading-tight">{education.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">
                  {education.school}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{education.note}</p>
              </div>
              <div>
                <p className={meta}>Languages</p>
                <dl className="mt-3 space-y-3">
                  {languages.map((language) => (
                    <div key={language.name}>
                      <dt className="font-display text-3xl leading-tight">{language.name}</dt>
                      <dd className="text-sm text-muted-foreground">{language.level}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Section>

          <Section id="contact" index="06" label="Contact">
            <p className={meta}>Open to Senior Full Stack roles</p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-6 block font-display text-[clamp(1.75rem,5.6vw,4rem)] leading-none break-words underline decoration-primary decoration-1 underline-offset-8 transition-colors hover:text-primary"
            >
              {profile.email}
            </a>
            <p className="mt-8 max-w-xl text-[15px] leading-relaxed text-foreground/80">
              Currently in {profile.location}.
            </p>
          </Section>
        </main>

        <footer className={`${meta} flex flex-wrap justify-between gap-2 border-t border-foreground/15 py-8`}>
          <p>© 2026 Philip Jose</p>
          <p>{profile.location}</p>
        </footer>
      </div>
    </div>
  );
}
