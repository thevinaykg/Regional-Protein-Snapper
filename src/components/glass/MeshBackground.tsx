/**
 * Neumorphism needs one flat material, so the "scene" is just the paper the surfaces are pushed
 * out of, with a faint grain so the big flat area does not look like a screenshot.
 * Fixed and non-interactive.
 */
export function MeshBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-base">
      <div className="absolute inset-0 opacity-[0.06] mix-blend-multiply [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22140%22 height=%22140%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
    </div>
  );
}
