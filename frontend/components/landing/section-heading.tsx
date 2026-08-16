import { Badge } from "@/components/ui/badge";

export function SectionHeading({ eyebrow, title, description, align = "center" }: { eyebrow: string; title: string; description: string; align?: "left" | "center" }) {
  return <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}><Badge variant="secondary" className="mb-5 border border-primary/10 bg-primary/5 text-primary">{eyebrow}</Badge><h2 className="text-balance text-3xl font-extrabold tracking-[-0.04em] text-foreground sm:text-4xl lg:text-5xl">{title}</h2><p className="mt-5 text-pretty text-base leading-8 text-muted-foreground sm:text-lg">{description}</p></div>;
}
