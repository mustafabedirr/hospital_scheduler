import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { faqItems, processSteps } from "./landing-content";
import { SectionHeading } from "./section-heading";

export function HowItWorksSection() {
  return <section id="how-it-works" className="scroll-mt-24 px-5 py-20 sm:px-6 lg:px-8 lg:py-28"><div className="mx-auto max-w-7xl"><SectionHeading eyebrow="Üç adımda başlangıç" title="Kurulum değil, çalışma düzeni" description="Ekibinizi tanımlayın; MediPlan planlama sürecini görünür, yönetilebilir ve tekrar edilebilir hale getirsin." /><ol className="mt-14 grid gap-4 lg:grid-cols-3">{processSteps.map(({ title, description, icon: Icon }, index) => <li key={title}><Card className="relative h-full overflow-hidden p-7 shadow-none"><span className="absolute right-5 top-3 text-7xl font-black text-primary/[0.06]">{index + 1}</span><span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon className="size-5" /></span><h3 className="mt-8 text-xl font-bold">{title}</h3><p className="mt-3 leading-7 text-muted-foreground">{description}</p></Card></li>)}</ol></div></section>;
}
export function FaqSection() {
  return <section id="faq" className="scroll-mt-24 border-y border-border bg-card px-5 py-20 sm:px-6 lg:px-8 lg:py-28"><div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.75fr_1.25fr]"><SectionHeading align="left" eyebrow="Sık sorulanlar" title="Başlamadan önce merak edilenler" description="Ürünün kurumunuza nasıl uyarlanacağını birlikte değerlendirebiliriz." /><Accordion type="single" collapsible className="rounded-2xl border border-border px-6">{faqItems.map((item, index) => <AccordionItem key={item.question} value={`item-${index}`}><AccordionTrigger>{item.question}</AccordionTrigger><AccordionContent>{item.answer}</AccordionContent></AccordionItem>)}</Accordion></div></section>;
}
export function LandingCta() {
  return <section className="px-5 py-16 sm:px-6 lg:px-8 lg:py-24"><div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#243f9d] px-6 py-12 text-white shadow-[0_30px_80px_rgba(36,63,157,0.24)] sm:px-10 lg:flex lg:items-center lg:justify-between lg:px-16 lg:py-16"><div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-200">Ekibiniz için daha net bir plan</p><h2 className="mt-4 text-3xl font-black tracking-[-0.04em] sm:text-5xl">Planlama yükünü birlikte azaltalım.</h2><p className="mt-4 text-lg leading-8 text-blue-100">Kurum yapınızı oluşturun ve MediPlan deneyimini ekibiniz için değerlendirin.</p></div><Button asChild size="lg" variant="secondary" className="mt-8 rounded-xl bg-white text-[#243f9d] hover:bg-blue-50 lg:mt-0"><Link href="/signup">Demo talep et <ArrowRight /></Link></Button></div></section>;
}
