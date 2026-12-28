/**
 * The scene behind the glass. Glass only reads as glass when there is something colourful to
 * blur, so this is four soft light sources (peach, sky, rose, periwinkle) on a pale base; deep dusk colours in dark mode. Never green: green belongs to protein. They
 * drift very slowly and the drift stops for reduced motion. Fixed, non-interactive, and cheap:
 * plain radial gradients, no filters.
 */
export function MeshBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-base">
      <div className="scene-blob scene-a" />
      <div className="scene-blob scene-b" />
      <div className="scene-blob scene-c" />
      <div className="scene-blob scene-d" />
    </div>
  );
}
