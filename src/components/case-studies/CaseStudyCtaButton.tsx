import type { ReactElement } from "react";
import NavLink from "@/components/NavLink";

const DEFAULT_CTA_LABEL = "Work With Us";
const DEFAULT_CTA_URL = "/contact";

const BASE_CLASS =
  "inline-block rounded-lg bg-gold px-8 py-4 text-base font-bold text-[#021f2e] shadow-lg transition-all duration-200 hover:scale-[1.03] hover:bg-[#e5c256] hover:shadow-xl";

interface CaseStudyCtaButtonProps {
  label: string;
  url: string;
  className?: string;
}

export default function CaseStudyCtaButton({
  label,
  url,
  className,
}: CaseStudyCtaButtonProps): ReactElement {
  const text = label.trim() || DEFAULT_CTA_LABEL;
  const href = url.trim() || DEFAULT_CTA_URL;
  const classes = className ? `${BASE_CLASS} ${className}` : BASE_CLASS;

  if (/^https?:\/\//i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {text}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  if (/^(mailto|tel):/i.test(href)) {
    return (
      <a href={href} className={classes}>
        {text}
      </a>
    );
  }

  return (
    <NavLink href={href} className={classes}>
      {text}
    </NavLink>
  );
}