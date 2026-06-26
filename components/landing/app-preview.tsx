import Image from "next/image";

import { cn } from "@/lib/utils";

import { appHighlights, previewScreens } from "./landing-data";

type AppPreviewProps = {
  compact?: boolean;
};

export function AppPreview({ compact = false }: AppPreviewProps) {
  const visibleScreens = compact ? previewScreens.slice(0, 3) : previewScreens;

  if (compact) {
    const heroScreens = [
      {
        className:
          "left-0 top-16 z-10 hidden w-[38%] max-w-[230px] -rotate-3 sm:absolute sm:block lg:w-[245px] lg:max-w-none xl:w-[275px]",
        screen: visibleScreens[1],
      },
      {
        className: "relative z-20 mx-auto w-[76%] max-w-[320px] sm:w-[50%] lg:w-[300px] lg:max-w-none xl:w-[340px]",
        screen: visibleScreens[0],
      },
      {
        className:
          "right-0 top-24 z-10 hidden w-[38%] max-w-[230px] rotate-3 sm:absolute sm:block lg:w-[245px] lg:max-w-none xl:w-[275px]",
        screen: visibleScreens[2],
      },
    ] as const;

    return (
      <div
        className={cn(
          "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700",
        )}
      >
        <div className="relative mx-auto flex min-h-[540px] w-full max-w-[820px] items-start justify-center sm:min-h-[620px] lg:min-h-[630px] lg:max-w-[760px] xl:min-h-[800px] xl:max-w-[860px]">
          {heroScreens.map(({ className, screen }, index) => (
            <figure
              className={cn(
                "group rounded-[2rem] border border-border bg-card p-2",
                "shadow-sm transition duration-300 hover:-translate-y-1",
                "hover:shadow-md motion-reduce:transition-none",
                "motion-reduce:hover:translate-y-0",
                className,
              )}
              key={screen.src}
            >
              <div className="overflow-hidden rounded-[1.5rem] bg-muted">
                <Image
                  alt={screen.alt}
                  className="h-auto w-full"
                  height={3120}
                  priority={index === 1}
                  sizes={
                    index === 1
                      ? "(min-width: 1280px) 470px, (min-width: 1024px) 410px, (min-width: 640px) 50vw, 76vw"
                      : "(min-width: 1280px) 300px, (min-width: 1024px) 265px, 38vw"
                  }
                  src={screen.src}
                  width={1440}
                />
              </div>
            </figure>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700",
      )}
    >
      <div className="relative mx-auto max-w-5xl">
        <div
          className={cn("grid grid-cols-2 items-end justify-center gap-4 sm:grid-cols-3", "sm:gap-5 lg:grid-cols-5")}
        >
          {visibleScreens.map((screen, index) => (
            <figure
              className={cn(
                "group rounded-[2rem] border border-border bg-card p-2",
                "shadow-sm transition duration-300 hover:-translate-y-1",
                "hover:shadow-md motion-reduce:transition-none",
                "motion-reduce:hover:translate-y-0",
                index % 2 === 1 ? "sm:translate-y-6" : "",
              )}
              key={screen.src}
            >
              <div className="overflow-hidden rounded-[1.5rem] bg-muted">
                <Image
                  alt={screen.alt}
                  className="h-auto w-full"
                  height={3120}
                  sizes="(min-width: 1024px) 180px, (min-width: 640px) 28vw, 44vw"
                  src={screen.src}
                  width={1440}
                />
              </div>
              <figcaption className="px-2 py-3 text-center text-xs font-medium text-muted-foreground">
                {screen.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <ul className="mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {appHighlights.map((highlight) => (
          <li
            className={[
              "rounded-md border border-border bg-card px-4 py-3",
              "text-sm font-medium text-foreground shadow-sm",
            ].join(" ")}
            key={highlight}
          >
            {highlight}
          </li>
        ))}
      </ul>
    </div>
  );
}
