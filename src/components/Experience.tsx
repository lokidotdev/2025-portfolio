"use client";

import { MotionConfig, m } from "motion/react";
import { useGlobalContext } from "@/context/globalContext";
import SectionHeading from "./ui/SectionHeading";
import { themeTokens } from "@/lib/theme";
import {
  experiences,
  formatDate,
  type ExperienceItem,
} from "@/constants/experience";


const Row = ({
  item,
  index,
  darkTheme,
}: {
  item: ExperienceItem;
  index: number;
  darkTheme: boolean;
}) => {
  const { subtle, border } = themeTokens(darkTheme);
  const current = !item.end;

  // Rows are information, not links — no hover state that suggests otherwise.
  return (
    <m.li
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className={`border-b ${border}`}
    >
      <div className="grid grid-cols-1 gap-y-2 py-7 md:grid-cols-12 md:items-baseline md:gap-x-8 md:py-10">
        <p className={`flex items-center gap-2 text-xs tabular-nums md:col-span-3 md:text-base ${subtle}`}>
          {current && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-(--color-brand)" />}
          {formatDate(item.start)} – {current ? "Present" : formatDate(item.end!)}
        </p>

        <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-medium leading-[110%] tracking-[-0.02em] md:col-span-5 md:text-4xl">
          {item.company}
        </h3>

        <p className={`text-balance text-sm font-light md:col-span-4 md:text-right md:text-lg ${subtle}`}>
          {item.role}
        </p>
      </div>
    </m.li>
  );
};

export default function ExperienceSection() {
  const { darkTheme } = useGlobalContext();
  const { text, subtle } = themeTokens(darkTheme);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="experience"
        className={`${darkTheme ? "dark-theme-bg" : "light-theme-bg"} ${text} w-full`}
      >
        <div className="mx-auto w-full max-w-7xl px-5 py-16 md:px-16 md:py-32">
          <SectionHeading
            title="Experience"
            tagline="Where I've worked"
            subtle={subtle}
            variant="section"
            className="mb-12 md:mb-24"
          />

          <ol>
            {experiences.map((item, index) => (
              <Row key={item.id} item={item} index={index} darkTheme={darkTheme} />
            ))}
          </ol>
        </div>
      </section>
    </MotionConfig>
  );
}
