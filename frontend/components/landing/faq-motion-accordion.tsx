"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type FaqMotionAccordionItem = {
  answer: string;
  question: string;
};

type FaqMotionAccordionProps = {
  items: FaqMotionAccordionItem[];
};

export function FaqMotionAccordion({ items }: FaqMotionAccordionProps) {
  const [openItem, setOpenItem] = useState(items[0] ? "faq-0" : "");
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);

  return (
    <Accordion
      data-faq-motion-accordion
      collapsible
      type="single"
      value={openItem}
      onValueChange={setOpenItem}
      className="w-full"
    >
      {items.map((item, index) => {
        const value = `faq-${index}`;
        const isActive = openItem === value;
        const isHovered = hoveredValue === value;
        const isLastItem = index === items.length - 1;

        return (
          <AccordionItem
            data-faq-motion-item
            key={item.question}
            value={value}
            className="relative border-none"
            onMouseEnter={() => setHoveredValue(value)}
            onMouseLeave={() => setHoveredValue(null)}
          >
            <AccordionTrigger className="cursor-pointer px-1 py-5 hover:no-underline [&_[data-slot=accordion-trigger-icon]]:hidden">
              <div className="flex w-full items-center gap-5">
                <div className="relative flex size-10 shrink-0 items-center justify-center">
                  <motion.div
                    className="absolute inset-0 rounded-full bg-foreground"
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : isHovered ? 0.1 : 0,
                      scale: isActive ? 1 : isHovered ? 0.85 : 0,
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  />
                  <motion.span
                    className="font-data relative z-10 text-xs font-bold"
                    animate={{
                      color: isActive
                        ? "hsl(var(--primary-foreground))"
                        : "hsl(var(--muted-foreground))",
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </motion.span>
                </div>

                <motion.span
                  className="font-heading text-left text-base font-extrabold"
                  animate={{
                    color:
                      isActive || isHovered
                        ? "hsl(var(--foreground))"
                        : "hsl(var(--muted-foreground))",
                    x: isActive || isHovered ? 4 : 0,
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                >
                  {item.question}
                </motion.span>

                <motion.div
                  className="ml-auto flex size-8 shrink-0 items-center justify-center"
                  animate={{
                    opacity: isActive || isHovered ? 1 : 0.42,
                    rotate: isActive ? 45 : 0,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <Plus className="size-4 text-foreground" />
                </motion.div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="pb-6 pl-[3.75rem] pr-4 text-[15px] leading-7 text-muted-foreground">
              {item.answer}
            </AccordionContent>

            {isLastItem ? null : (
              <>
                <div data-faq-motion-divider className="absolute bottom-0 left-0 right-0 h-px bg-border" />
                <motion.div
                  data-faq-motion-active-line
                  className="absolute bottom-0 left-0 h-px origin-left bg-foreground"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: isActive ? 1 : isHovered ? 0.3 : 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              </>
            )}
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
