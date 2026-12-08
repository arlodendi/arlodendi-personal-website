// A Liquid Glass panel (Glisse). Hydrated so its rim bends the light and answers the pointer.
import type { ReactNode } from 'react';
import { Glass } from 'glisse';

export default function GlassPanel({ children }: { children?: ReactNode }) {
  return (
    <Glass variant="regular" className="glass-panel">
      {children}
    </Glass>
  );
}
