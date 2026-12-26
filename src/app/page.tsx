import { GlassCard } from "@/components/glass";

// Placeholder. The dashboard screen (Protein Ring) lands in the next step.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md items-center justify-center px-4 pt-safe pb-safe px-safe">
      <GlassCard className="text-center">
        <p className="text-sm uppercase tracking-widest text-white/60">ProteinSnap</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Ready to build</h1>
        <p className="mt-2 text-white/60">Glass UI kit and store are wired up.</p>
      </GlassCard>
    </main>
  );
}
