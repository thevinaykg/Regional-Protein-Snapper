/**
 * The scene the glass sits on: a thali seen from above. Turmeric, beetroot and spinach pools
 * of light on burnt-aubergine ink, plus a few crisp-edged "katori" discs and rims so the glass
 * has real edges to bend and blur. Fixed, non-interactive, transform-only drift.
 */
export function MeshBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_85%_-5%,rgb(255_160_40/0.28),transparent_60%),radial-gradient(80%_55%_at_0%_105%,rgb(209_36_95/0.3),transparent_62%),radial-gradient(70%_50%_at_100%_85%,rgb(25_184_122/0.22),transparent_60%)]" />

      {/* Soft pools */}
      <div className="absolute -right-[30vw] -top-[12vh] size-[95vw] max-h-[640px] max-w-[640px] animate-drift-a rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffd27a,#f59a1c_55%,#c4560e)] opacity-[0.82] blur-[3px] will-change-transform" />
      <div className="absolute -bottom-[18vh] -left-[34vw] size-[100vw] max-h-[700px] max-w-[700px] animate-drift-b rounded-full bg-[radial-gradient(circle_at_60%_35%,#ff5d8f,#c2185b_55%,#6d0c3a)] opacity-[0.78] blur-[3px] will-change-transform" />
      <div className="absolute right-[-22vw] top-[46vh] size-[62vw] max-h-[420px] max-w-[420px] animate-drift-c rounded-full bg-[radial-gradient(circle_at_40%_30%,#5df2b0,#19b87a_55%,#0a6b47)] opacity-[0.7] blur-[2px] will-change-transform" />

      {/* Katori rims: thin bright circles give the glass edges to refract */}
      <div className="absolute left-[-14vw] top-[20vh] size-[58vw] max-h-[380px] max-w-[380px] rounded-full border-2 border-white/10" />
      <div className="absolute -right-[8vw] bottom-[14vh] size-[46vw] max-h-[300px] max-w-[300px] rounded-full border-2 border-white/10" />

      {/* Veil: keeps the lowest third calm so list text stays legible */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(16_8_13/0.55)_100%)]" />
      {/* Fine grain keeps big gradients from banding on OLED. */}
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay [background-image:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>')]" />
    </div>
  );
}
