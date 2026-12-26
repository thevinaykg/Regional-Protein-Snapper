/**
 * Deep mesh-gradient backdrop that makes the glass pop.
 * Fixed, non-interactive, and animated with transform-only drift (compositor friendly).
 */
export function MeshBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink"
    >
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,#1b1646_0%,transparent_60%),radial-gradient(100%_70%_at_50%_110%,#06231f_0%,transparent_65%)]" />
      <div className="absolute -left-[20vw] -top-[10vh] size-[80vw] max-h-[560px] max-w-[560px] animate-drift-a rounded-full bg-iris/60 blur-[90px] will-change-transform" />
      <div className="absolute -right-[25vw] top-[28vh] size-[85vw] max-h-[600px] max-w-[600px] animate-drift-b rounded-full bg-protein-deep/45 blur-[100px] will-change-transform" />
      <div className="absolute -bottom-[15vh] left-[5vw] size-[75vw] max-h-[520px] max-w-[520px] animate-drift-c rounded-full bg-fuchsia-500/35 blur-[100px] will-change-transform" />
      {/* Fine grain keeps big gradients from banding on OLED. */}
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
    </div>
  );
}
