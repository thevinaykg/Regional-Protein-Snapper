import { notFound } from "next/navigation";
import { KitPreview } from "./KitPreview";

// Component playground for the glass kit. Hidden in production.
export default function KitPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <KitPreview />;
}
