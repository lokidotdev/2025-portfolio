"use client";

import Link from "next/link";
import { Github, Mail, X } from "lucide-react";
import { useGlobalContext } from "@/context/globalContext";
import { themeTokens } from "@/lib/theme";
import ProximityText from "./ui/ProximityText";
import Typewriter from "./ui/Typewriter";
import MagneticButton from "./ui/MagneticButton";
import SocialHoverCard from "./SocialHoverCard";
import { m } from "motion/react";

type Platform = "github" | "twitter";

const socialLinks: {
  icon: React.ReactNode;
  href: string;
  label: string;
  platform?: Platform;
}[] = [
  {
    icon: <Github size={22} strokeWidth={1.5} />,
    href: "https://github.com/lokidotdev",
    label: "Github",
    platform: "github",
  },
  {
    icon: <X size={20} strokeWidth={1.5} />,
    href: "https://www.x.com/lokidotdev/",
    label: "X",
    platform: "twitter",
  },
  {
    icon: <Mail size={22} strokeWidth={1.5} />,
    href: "mailto:lokeshyadv8177@gmail.com",
    label: "Email",
  },
];

const DESC =
  "Full-stack web developer building fast, interactive, and visually polished web experiences with modern technologies.";

const HeroSection = () => {
  const { darkTheme } = useGlobalContext();
  const { text, bg } = themeTokens(darkTheme);

  return (
    <div
      className={`${bg} ${text} transition-colors flex h-svh min-h-[560px] max-h-[760px] w-full flex-col md:min-h-[640px] md:max-h-[1000px]`}
    >
      <main className="mx-auto p-4 md:p-20 flex w-full max-w-7xl flex-1 flex-col justify-center items-center gap-12 md:gap-20">
        <m.h1
          initial={{ opacity: 0, scale: 0.9, backdropFilter: "blur(2px)" }}
          animate={
            {
              opacity: 1,
              scale: 1,
              backdropFilter: "blur(0px)",
            }
          }
          className="hidden md:flex md:justify-center hero-heading w-full text-center italic md:text-[8vw] font-thin tracking-[-8%] leading-[100%]"
        >
          <ProximityText
            text="DESiGN ENGiNEER"
            // The italic R overhangs its box on the right while the D's ink starts
            // inside its box on the left, so the ink sits ~0.1em right of centre.
            // Right padding widens the box by twice that, pulling the ink back.
            className="justify-center pr-[0.2em]"
            maxDistance={200}
            minWeight={100}
            maxWeight={700}
          />
        </m.h1>

        <div className="flex flex-col gap-4 md:hidden items-center justify-start w-full">
          <div className="flex gap-4 items-center w-full">
            <m.img
              initial={{ opacity: 0, scale: 0.9, backdropFilter: "blur(2px)" }}
              animate={
                {
                  opacity: 1,
                  scale: 1,
                  backdropFilter: "blur(0px)",
                }
              }
              src="/images/portfolio-sq-160.webp"
              width={80}
              height={80}
              fetchPriority="high"
              alt="Lokesh Yadav"
              className="h-20 w-20 md:h-60 md:w-60 shrink-0 object-contain "
            />
            <h1 className="hero-heading w-full text-left italic text-5xl font-thin tracking-[-8%] leading-[100%]">
              DESiGN <br /> ENGiNEER
            </h1>
          </div>
          <p className=" desc leading-[110%] tracking-tight min-h-[3.6em] font-light pr-3">
            {/* type the intro in once the loader clears */}
            <Typewriter
              text={DESC}
              start
              speed={18}
              startDelay={300}
            />
          </p>
        </div>

        <div className=" flex w-full mx-auto max-w-2xl items-center gap-4 md:justify-center md:gap-14">
          <m.img
            initial={{ opacity: 0, scale: 0.9, backdropFilter: "blur(2px)" }}
            animate={
              {
                opacity: 1,
                scale: 1,
                backdropFilter: "blur(0px)",
              }
            }
            src="/images/portfolio-sq-480.webp"
            width={240}
            height={240}
            alt="Lokesh Yadav"
            className="h-10 w-10 md:h-60 md:w-60 shrink-0 object-contain hidden md:block"
          />

          <div className="flex flex-col gap-8 md:justify-between md:text-left text-xs md:text-xl self-stretch font-light md:font-normal flex-1 min-w-0">
            <p className=" desc leading-[110%] tracking-tight min-h-[3.6em] hidden md:block w-full text-left">
              {/* type the intro in once the loader clears */}
              <Typewriter
                text={DESC}
                start
                speed={18}
                startDelay={300}
              />
            </p>

            <ul className="flex flex-col gap-1.5 text-sm md:text-lg leading-[110%] tracking-tight overflow-hidden">
              <li>
                //{" "}
                <m.span
                  className="inline-block"
                  initial={{
                    x: "-100%",
                    opacity: 0,
                  }}
                  animate={
                    {
                      x: "0%",
                      opacity: 1,
                    }
                  }
                >
                  FRONTEND
                </m.span>
              </li>
              <li>
                //{" "}
                <m.span
                  className="inline-block"
                  initial={{
                    x: "-100%",
                    opacity: 0,
                  }}
                  animate={
                    {
                      x: "0%",
                      opacity: 1,
                    }
                  }
                >
                  BACKEND
                </m.span>
              </li>
              <li>
                //{" "}
                <m.span
                  className="inline-block"
                  initial={{
                    x: "-100%",
                    opacity: 0,
                  }}
                  animate={
                    {
                      x: "0%",
                      opacity: 1,
                    }
                  }
                >
                  DESIGN
                </m.span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-20 w-full md:w-fit text-base md:text-2xl font-light md:font-normal">
          <MagneticButton strength={0.4}>
            <a
            href="/connect"
            className="leading-[110%] tracking-tight text-(--color-design) text-left cursor-pointer whitespace-nowrap overflow-hidden">
              [{" "}
              <m.span
                initial={{
                  width: "0%",
                  opacity: 0,
                }}
                animate={
                  {
                    width: "auto",
                    opacity: 1,
                  }
                }
                transition={
                  {
                    delay: 0.2,
                  }
                }
                className="inline-block"
              >
                AVAILABLE FOR WORK
              </m.span>{" "}
              ]
            </a>
          </MagneticButton>

          <div className="hidden md:flex items-center gap-6">
            {socialLinks.map((link) => {
              const anchor = (
                <Link
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className="inline-flex transition-transform duration-200 ease-out hover:scale-110 hover:text-(--color-design) active:scale-95"
                >
                  <m.span
                    initial={{
                      opacity: 0,
                      scale: 0.9,
                      backdropFilter: "blur(2px)",
                    }}
                    animate={
                      {
                        opacity: 1,
                        scale: 1,
                        backdropFilter: "blur(0px)",
                      }
                    }
                    className="span"
                  >
                    {link.icon}
                  </m.span>
                </Link>
              );

              return link.platform ? (
                <SocialHoverCard
                  key={link.label}
                  platform={link.platform}
                  darkTheme={darkTheme}
                >
                  {anchor}
                </SocialHoverCard>
              ) : (
                anchor
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              document
                .getElementById("projects")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="leading-[110%] transition-colors duration-200 ease-out hover:text-(--color-design) whitespace-nowrap overflow-hidden text-left md:text-right"
          >
            [{" "}
            <m.span
              initial={{
                width: "0%",
                opacity: 0,
              }}
              animate={
                {
                  width: "auto",
                  opacity: 1,
                }
              }
              transition={
                {
                  delay: 0.2,
                }
              }
              className="inline-block "
            >
              RECENT PROJECTS
            </m.span>{" "}
            ]
          </button>
        </div>

        <div className="md:hidden flex gap-4 w-full">
          {socialLinks.map((link) => {
            const anchor = (
              <Link
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className="inline-flex transition-transform duration-200 ease-out hover:scale-110 hover:text-(--color-design) active:scale-95"
              >
                {link.icon}
              </Link>
            );

            return link.platform ? (
              <SocialHoverCard
                key={link.label}
                platform={link.platform}
                darkTheme={darkTheme}
              >
                {anchor}
              </SocialHoverCard>
            ) : (
              anchor
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default HeroSection;
