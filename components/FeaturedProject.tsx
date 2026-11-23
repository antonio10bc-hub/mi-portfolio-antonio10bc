import GameMedia from "@/components/GameMedia";
import { Cross, InkArrow, InkStar } from "@/components/Ink";
import { InkFrame, ScribbleCircle } from "@/components/InkBox";
import type { Project } from "@/lib/projects";
import type { Dict } from "@/lib/i18n";

/**
 * El proyecto estrella, solo y arriba del todo de la página de juegos: a lo ancho
 * de las dos columnas de fichas, dentro de su propio marco a mano y con una
 * estrella grande de tinta pinchada en la esquina. En escritorio, las pantallas de
 * la app a la izquierda y el texto a la derecha; en el móvil, una debajo de otra.
 * Sigue el idioma de las fichas (captura torcida que se endereza, nombre rotulado,
 * descripción en lápiz, verbo que se rodea al pasar el ratón), pero más grande.
 */
export default function FeaturedProject({ project, t, lang }: { project: Project; t: Dict; lang: string }) {
  return (
    <a
      href={project.href}
      target="_blank"
      rel="noopener noreferrer"
      data-track="featured_clicked"
      data-track-project={project.name}
      className="ink-host group relative grid grid-cols-1 items-center gap-8 px-5 pb-8 pt-14 text-ink md:px-10 md:pb-12 md:pt-16 lg:grid-cols-12 lg:gap-12"
    >
      <InkFrame seed="featured-frame" scroll outset={0} width={3} />

      {/* La estrella, pinchada en la esquina del marco, con dos cruces que titilan. */}
      <span aria-hidden className="absolute -left-3 -top-7 md:-left-6 md:-top-9">
        <InkStar seed="featured-star" className="h-16 w-16 -rotate-12 text-ink transition-transform duration-700 ease-spring group-hover:rotate-12 group-hover:scale-110 md:h-20 md:w-20" />
        <Cross className="absolute -right-4 top-1 h-3.5 w-3.5 animate-twinkle text-ink" />
        <Cross className="absolute -right-1 bottom-0 h-2.5 w-2.5 animate-twinkle text-ink [animation-delay:1.2s]" />
      </span>
      <span className="note absolute left-16 top-4 text-ink md:left-20 md:top-5">
        {t.featured} <span className="text-mute">· {t.featuredKind}</span>
      </span>

      {/* Las pantallas reales de la app, en una ventana ancha (2:1). */}
      <div className="relative -rotate-[0.8deg] transition-transform duration-700 ease-spring group-hover:rotate-0 lg:col-span-7">
        <div className="relative aspect-[2/1] overflow-hidden" style={{ backgroundColor: project.tint }}>
          <div className="absolute inset-0 transition-transform duration-700 ease-smooth group-hover:scale-[1.03] motion-reduce:group-hover:scale-100">
            <GameMedia screenshot={project.screenshot} alt={t.screenshot(project.name)} priority />
          </div>
        </div>
        <InkFrame seed="featured-shot" scroll outset={6} width={2.8} />
      </div>

      <div className="lg:col-span-5">
        <h2 className="hand-display text-[clamp(2.75rem,6.5vw,5.5rem)]">{project.name}</h2>
        <p className="hand mt-4 text-mute md:text-lg">{lang === "es" ? project.taglineEs : project.tagline}</p>
        <span className="mt-6 flex items-center gap-2">
          <span className="relative">
            <ScribbleCircle seed="featured-explore" width={2.4} hover />
            <span className="hand-display block text-[1.9rem] md:text-[2.25rem]">{t.explore}</span>
          </span>
          <InkArrow
            seed="featured-arrow"
            className="h-5 w-14 transition-transform duration-500 ease-spring group-hover:translate-x-2 md:h-6 md:w-16"
          />
        </span>
      </div>
    </a>
  );
}
