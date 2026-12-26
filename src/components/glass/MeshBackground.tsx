/**
 * The scene the glass sits on: deep navy with slow pools of aqua, blue and violet light, as if
 * seen through water, plus two glass bubbles at the edges so the blur has crisp shapes to bend.
 * Fixed, non-interactive, transform-only drift.
 */
export function MeshBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(90%_55%_at_15%_-5%,rgb(40_120_200/0.38),transparent_62%),radial-gradient(80%_55%_at_100%_100%,rgb(120_80_255/0.34),transparent_62%),radial-gradient(70%_45%_at_0%_70%,rgb(20_200_190/0.18),transparent_60%)]" />

      {/* Light pools */}
      <div className="absolute -left-[30vw] -top-[14vh] size-[95vw] max-h-[620px] max-w-[620px] animate-drift-a rounded-full bg-[radial-gradient(circle_at_40%_35%,#2f86d8,#1b4f96_55%,#0e2a5a)] opacity-[0.55] blur-[6px] will-change-transform" />
      <div className="absolute -bottom-[16vh] -right-[34vw] size-[100vw] max-h-[680px] max-w-[680px] animate-drift-b rounded-full bg-[radial-gradient(circle_at_40%_35%,#8d6bff,#5a3fd1_55%,#2a1a7a)] opacity-[0.5] blur-[6px] will-change-transform" />
      <div className="absolute -left-[20vw] top-[55vh] size-[60vw] max-h-[400px] max-w-[400px] animate-drift-c rounded-full bg-[radial-gradient(circle_at_40%_30%,#4ff0d8,#139f9a_55%,#06504f)] opacity-[0.4] blur-[4px] will-change-transform" />

      {/* Glass bubbles: crisp rims and a specular dot, so there is something to refract */}
      <div className="absolute -left-[10vw] top-[58vh] size-[26vw] max-h-[150px] max-w-[150px] rounded-full border border-white/25 bg-[radial-gradient(circle_at_30%_25%,rgb(255_255_255/0.35),rgb(120_200_255/0.08)_45%,rgb(255_255_255/0.05))]" />
      <div className="absolute -right-[7vw] top-[24vh] size-[22vw] max-h-[120px] max-w-[120px] rounded-full border border-white/25 bg-[radial-gradient(circle_at_30%_25%,rgb(255_255_255/0.35),rgb(180_150_255/0.1)_45%,rgb(255_255_255/0.05))]" />
      <div className="absolute right-[10vw] top-[70vh] size-[9vw] max-h-[50px] max-w-[50px] rounded-full border border-white/20 bg-white/5" />

      {/* Veil: keeps the lowest third calm so list text stays legible */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(7_11_26/0.6)_100%)]" />
      {/* Fine grain keeps big gradients from banding on OLED. */}
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
    </div>
  );
}
