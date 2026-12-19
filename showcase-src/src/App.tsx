import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { siteContent, studio } from "./config/studio";
import { Showcase } from "./components/Showcase";

export default function App() {
  useEffect(() => {
    document.title = `${studio.name} — ${studio.headlineLead}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", studio.lede);
  }, []);

  const reduce = useReducedMotion();

  return (
    <div className="min-h-screen">
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to work
      </a>
      <motion.header
        initial={reduce ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="sticky top-0 z-40 border-b border-[#e7dfd4] bg-[#f7f3ec]/90 backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5 text-[#1c1612]">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-white">
              {studio.mark}
            </span>
            <span className="font-medium tracking-tight">{studio.name}</span>
          </a>
          <nav aria-label="Page" className="hidden items-center gap-6 text-sm text-[#5c534c] sm:flex">
            {siteContent.nav.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-[#1c1612]">
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#contact"
            className="rounded-full bg-[#1c1612] px-3.5 py-1.5 text-sm font-semibold text-[#f7f3ec] hover:bg-[#3a312b]"
          >
            {studio.contactLabel}
          </a>
        </div>
      </motion.header>

      <main id="top" className="mx-auto max-w-[1200px] px-4 pb-20 sm:px-6">
        <Showcase />

        <section id="services" className="scroll-mt-24 pt-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9a3412]">{siteContent.sections.servicesEyebrow}</p>
          <h2 className="mt-2 max-w-xl font-serif text-4xl tracking-tight text-[#1c1612] sm:text-5xl">
            {siteContent.sections.servicesHeading.replace("{name}", studio.name)}
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {studio.services.map((service) => (
              <li key={service.title} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dfd4]">
                <h3 className="font-serif text-2xl text-[#1c1612]">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5c534c]">{service.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="scroll-mt-24 mt-16 rounded-[28px] bg-white px-6 py-10 text-[#1c1612] shadow-sm ring-1 ring-[#e7dfd4] sm:px-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9a3412]">{siteContent.sections.contactEyebrow}</p>
          <h2 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">{studio.contactHeadline}</h2>
          <p className="mt-3 max-w-xl text-[#5c534c]">{studio.contactBody}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${studio.email}`}
              className="rounded-full bg-[#1c1612] px-5 py-2.5 text-sm font-semibold text-[#f7f3ec]"
            >
              {studio.email}
            </a>
            {studio.emailIsPlaceholder && (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9a3412]">Placeholder address</p>
            )}
            <p className="text-sm text-[#5c564e]">{studio.location}</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e7dfd4]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-[#5c534c] sm:px-6">
          <p>
            {studio.name}
            <span className="mx-2 text-[#e7dfd4]">/</span>
            {new Date().getFullYear()}
          </p>
          <p className="max-w-xl text-xs leading-relaxed">{studio.footer}</p>
        </div>
      </footer>
    </div>
  );
}

