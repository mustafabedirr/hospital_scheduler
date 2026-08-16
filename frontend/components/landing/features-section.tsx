import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { featureItems, trustItems } from "./landing-content";
import { SectionHeading } from "./section-heading";

const featureTones = [
  "bg-[#eef3ff] text-[#4d6be5]",
  "bg-[#f3efff] text-[#7657e8]",
  "bg-[#e9f8f5] text-[#179b88]",
  "bg-[#ebf6ff] text-[#2388ca]",
  "bg-[#fff1f6] text-[#d15b86]",
  "bg-[#fff6e9] text-[#c77a17]",
];

export function TrustStrip() {
  return <section aria-label="Ürün güvenceleri" className="border-b border-[#dfe7fb] bg-[#f7f9ff]"><div className="mx-auto grid max-w-7xl divide-y divide-[#dfe7fb] px-5 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:px-8">{trustItems.map(({ title, description, icon: Icon }, index) => <div key={title} className="flex gap-3 px-4 py-7 first:pl-0 last:pr-0"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${featureTones[index]}`}><Icon className="size-5" /></span><div><h2 className="text-sm font-bold text-[#18284d]">{title}</h2><p className="mt-1 text-xs leading-5 text-[#6d7b9c]">{description}</p></div></div>)}</div></section>;
}

export function FeaturesSection() {
  return <section id="features" className="scroll-mt-24 bg-[#fbfcff] px-5 py-20 sm:px-6 lg:px-8 lg:py-28"><div className="mx-auto max-w-7xl"><SectionHeading eyebrow="Operasyon tek yerde" title="Planlama yükünü azaltan net bir çalışma düzeni" description="Dağınık tabloları, mesajları ve son dakika kontrollerini tek bir anlaşılır akışta birleştirin." /><div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{featureItems.map(({ title, description, icon: Icon }, index) => <Card key={title} className="group border-[#e4eafb] bg-white shadow-[0_16px_42px_rgba(60,88,177,0.07)] transition duration-300 hover:-translate-y-1 hover:border-[#aab9ff] hover:shadow-[0_24px_58px_rgba(63,102,241,0.13)]"><CardHeader className="p-7"><div className="mb-5 flex items-center justify-between"><span className={`grid size-11 place-items-center rounded-xl ${featureTones[index]}`}><Icon className="size-5" /></span><span className="font-mono text-xs text-[#97a3c0]">0{index + 1}</span></div><CardTitle className="text-[#18284d]">{title}</CardTitle><CardDescription className="mt-2 text-[15px] text-[#6d7b9c]">{description}</CardDescription></CardHeader></Card>)}</div></div></section>;
}
