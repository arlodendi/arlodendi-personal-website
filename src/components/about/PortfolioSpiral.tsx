// Portfolio: React Bits InfiniteSpiral of project covers. A click opens a pop-up with the
// bigger cover, the name and, when the project has one, its link. A Skullet skeleton holds the
// cover's place until it has loaded.
import { useEffect, useMemo, useRef, useState } from 'react';
import { SkeletonBox } from 'skullet/react';
import 'skullet/styles.css';
import InfiniteSpiral from './InfiniteSpiral';
import { ChromaticLink } from './ChromaticLink';

type Project = { title: string; thumb: string; image: string; link?: string };

export function PortfolioSpiral({ projects }: { projects: Project[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Project>();
  const [loaded, setLoaded] = useState<string>(); // the cover that has finished loading
  const items = useMemo(
    () => projects.map(({ title, thumb }) => ({ src: thumb, alt: title })),
    [projects],
  );

  // open once the content is rendered, so focus lands on Close, not the empty dialog
  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <InfiniteSpiral
        items={items}
        animationMode="all"
        cardWidth={180}
        cardHeight={180}
        radius={260}
        verticalSpacing={70}
        cardRadius={16}
        onItemClick={(_: unknown, index: number) => setOpen(projects[index])}
        className="about-spiral"
      />
      <dialog
        ref={dialog}
        className="about-project"
        onClose={() => setOpen(undefined)}
        // a click on the backdrop lands on the dialog itself
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      >
        {open && (
          <>
            <button
              type="button"
              className="about-project-close"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
            <div className="about-project-cover">
              {loaded !== open.image && (
                <SkeletonBox className="about-project-skeleton" width="100%" height="100%" />
              )}
              <img src={open.image} alt="" onLoad={() => setLoaded(open.image)} />
            </div>
            <h3>{open.title}</h3>
            {open.link && (
              <ChromaticLink href={open.link} target="_blank" rel="noopener">
                {new URL(open.link).hostname.replace(/^www\./, '')}
              </ChromaticLink>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
