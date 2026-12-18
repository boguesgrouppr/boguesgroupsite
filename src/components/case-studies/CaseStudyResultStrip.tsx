import Link from "next/link";
import type { CaseStudy } from "@/lib/case-studies-shared";
import { getResultHighlight } from "@/lib/case-study-headline";

const DEFAULT_CTA_LABEL = "Work With Us";
const DEFAULT_CTA_URL = "/contact";

const BUTTON_CLASS =
  "inline-flex shrink-0 items-center justify-center rounded-full bg-[#075E8B] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#064a6e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#075E8B] focus-visible:ring-offset-2";

interface CaseStudyResultStripProps {
  study: CaseStudy;
}

function isInternal(url: string): boolean {
  return url.startsWith("/") && !url.startsWith("//");
}

export default function CaseStudyResultStrip({ study }: CaseStudyResultStripProps) {
  const highlight = getResultHighlight(study.slug, study.key_metrics);
  const label = study.cta_label.trim() || DEFAULT_CTA_LABEL;
  const url = study.cta_url.trim() || DEFAULT_CTA_URL;
  const opensNewTab = !isInternal(url) && !/^(mailto|tel):/i.test(url);

  return (
    <section aria-label="Key result" className="border-b border-gray-200 bg-gray-50">
      <div
        className={`mx-auto flex max-w-7xl flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center ${
          highlight ? "sm:justify-between" : "sm:justify-end"
        }`}
      >
        {highlight?.kind === "override" && (
          <p className="font-heading text-xl font-bold text-[#075E8B] sm:text-2xl">
            {highlight.text}
          </p>
        )}
        {highlight?.kind === "metric" && (
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-heading text-3xl font-bold text-[#075E8B] sm:text-4xl">
              {highlight.value}
            </span>
            <span className="text-base font-medium text-gray-600 sm:text-lg">
              {highlight.label}
            </span>
          </p>
        )}

        {isInternal(url) ? (
          <Link href={url} className={BUTTON_CLASS}>
            {label}
          </Link>
        ) : (
          <a
            href={url}
            className={BUTTON_CLASS}
            {...(opensNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {label}
            {opensNewTab && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        )}
      </div>
    </section>
  );
}