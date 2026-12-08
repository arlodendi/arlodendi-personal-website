// A link with the ReactDrops Chromatic Button look. The component itself renders a <button>;
// the About contact links must stay real links (href, new tab, read as links).
import type { AnchorHTMLAttributes, CSSProperties } from 'react';
import { ChromaticSurface, chromaticDefaults } from './chromatic-surface';
import { chromaticButtonDefaults as d, chromaticButtonProjectionScale } from './chromatic-button';
import './chromatic-button.css';

const projectionScale = chromaticButtonProjectionScale(d.projectionScale, d.borderRadius);

export function ChromaticLink({
  children,
  className = '',
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...props}
      className={`chromatic-button ${className}`.trim()}
      data-hover-effect={d.hoverEffect}
      data-entrance={d.entrance}
      style={
        {
          '--chromatic-button-color': d.color,
          '--chromatic-button-radius': d.borderRadius / 100,
        } as CSSProperties
      }
    >
      <ChromaticSurface
        feather={d.feather}
        projectionScale={projectionScale}
        // as in ChromaticButton: the face keeps the material's projection, the rim uses the wider one
        centerProjectionScale={
          projectionScale - (d.projectionScale - chromaticDefaults.projectionScale)
        }
        borderRadius={d.borderRadius}
        hoverEffect={d.hoverEffect}
        intensity={d.intensity}
        grain={d.grain}
      />
      <span className="chromatic-button-content">{children}</span>
    </a>
  );
}
