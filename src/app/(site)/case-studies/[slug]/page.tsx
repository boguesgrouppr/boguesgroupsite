import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import NavLink from "@/components/NavLink";
import CaseStudyCtaButton from "@/components/case-studies/CaseStudyCtaButton";
import CaseStudyPdfDownload from "@/components/case-studies/CaseStudyPdfDownload";
import VimeoEmbed from "@/components/case-studies/VimeoEmbed";
import JsonLd from "@/components/JsonLd";
import { buildReviewSchema } from "@/lib/jsonld";
import {
  getCaseStudy,
  getCategoryLabel,
  getPublishedCaseStudySlugs,
} from "@/lib/case-studies";
import { getResultHighlight } from "@/lib/case-study-headline";
import { getSiteOrigin, toAbsoluteMediaUrl } from "@/lib/media-url";
import { BOGUES_ORGANIZATION } from "@/lib/structured-data";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getPublishedCaseStudySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = await getCaseStudy(slug);
  if (!caseStudy) return { title: "Case Study Not Found" };

  const title = `${caseStudy.title} - Bogues Group`;
  const description =
    caseStudy.short_description?.slice(0, 160) ??
    `Case study: ${caseStudy.title}`;
  const imageUrl = toAbsoluteMediaUrl(caseStudy.cover_image_url ?? "");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      siteName: "Bogues Group",
      url: `/case-studies/${slug}`,
      ...(imageUrl ? { images: [{ url: imageUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

function ContentSection({
  title,
  body,
}: {
  title: string;
  body: string | null | undefined;
}) {
  if (!body) return null;

  const paragraphs = body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section>
      <div className="mb-4 h-1 w-12 rounded-full bg-gold" />
      <h2 className="font-heading text-2xl font-bold text-navy md:text-3xl">
        {title}
      </h2>
      <div className="prose prose-lg mt-4 max-w-none text-body prose-p:leading-relaxed">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const caseStudy = await getCaseStudy(slug);

  if (!caseStudy) {
    notFound();
  }

  const highlight = getResultHighlight(caseStudy.slug, caseStudy.key_metrics);
  const pageUrl = `${getSiteOrigin()}/case-studies/${slug}`;
  const imageUrl = toAbsoluteMediaUrl(caseStudy.cover_image_url ?? "");
  const description =
    caseStudy.short_description?.slice(0, 160) ??
    `Case study: ${caseStudy.title}`;
  const hasTestimonial = Boolean(
    caseStudy.testimonial && caseStudy.testimonial_author,
  );

  const schemas: Record<string, unknown>[] = [
    {
      "@type": "Article",
      headline: caseStudy.title,
      description,
      articleSection: "Case Study",
      about: caseStudy.client,
      datePublished: caseStudy.created_at,
      dateModified: caseStudy.updated_at,
      author: BOGUES_ORGANIZATION,
      publisher: BOGUES_ORGANIZATION,
      mainEntityOfPage: pageUrl,
      url: pageUrl,
      ...(imageUrl ? { image: [imageUrl] } : {}),
    },
  ];

  if (caseStudy.testimonial) {
    schemas.push({
      "@type": "Review",
      reviewBody: caseStudy.testimonial,
      author: {
        "@type": "Person",
        name: caseStudy.testimonial_author ?? "Client",
      },
      itemReviewed: {
        "@type": "Organization",
        name: caseStudy.client,
      },
      publisher: BOGUES_ORGANIZATION,
    });
  }

  return (
    <div>
      <JsonLd data={schemas} />
      <section className="bg-navy py-16 text-white">
        <div className="mx-auto max-w-5xl px-6">
          <NavLink
            href="/case-studies"
            className="mb-6 inline-flex items-center text-sm text-white/70 transition-colors hover:text-gold"
          >
            <svg
              className="mr-2 h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Case Studies
          </NavLink>

          <h1 className="font-heading text-3xl font-bold text-white md:text-4xl lg:text-5xl">
            {caseStudy.title}
          </h1>
          <p className="mt-4 text-lg text-white/80">{caseStudy.client}</p>

          {caseStudy.categories.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {caseStudy.categories.map((category) => (
                <span
                  key={category}
                  className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold"
                >
                  {getCategoryLabel(category)}
                </span>
              ))}
            </div>
          )}

          {caseStudy.industry_tags.length > 0 && (
            <p className="mt-3 text-sm text-white/60">
              {caseStudy.industry_tags.join(" · ")}
            </p>
          )}

          <div
            className={`mt-8 flex flex-col gap-5 sm:flex-row sm:items-center ${
              highlight
                ? "rounded-xl border border-white/15 bg-white/5 px-5 py-5 sm:justify-between sm:px-6"
                : "sm:justify-start"
            }`}
          >
            {highlight && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                  Result
                </p>
                {highlight.kind === "override" ? (
                  <p className="mt-1 font-heading text-xl font-bold text-white sm:text-2xl">
                    {highlight.text}
                  </p>
                ) : (
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-heading text-3xl font-bold text-gold sm:text-4xl">
                      {highlight.value}
                    </span>
                    <span className="text-base font-medium text-white/80 sm:text-lg">
                      {highlight.label}
                    </span>
                  </p>
                )}
              </div>
            )}
            <CaseStudyCtaButton
              label={caseStudy.cta_label}
              url={caseStudy.cta_url}
              className="w-full shrink-0 text-center sm:w-auto"
            />
          </div>

          {caseStudy.cover_image_url && (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-xl shadow-xl">
              <Image
                src={caseStudy.cover_image_url}
                alt={
                  caseStudy.client
                    ? `${caseStudy.client} — ${caseStudy.title}`
                    : caseStudy.title
                }
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          )}

          {caseStudy.key_metrics && caseStudy.key_metrics.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {caseStudy.key_metrics.map((metric, index) => (
                <div
                  key={`${metric.label}-${index}`}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-4 text-center sm:px-4 sm:py-5"
                >
                  <p className="font-heading text-xl font-bold text-gold sm:text-2xl">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-[10px] font-medium uppercase leading-tight tracking-wider text-white/70 sm:text-xs">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-12 px-6 py-12 md:space-y-14 md:py-16">
        {caseStudy.overview && (
          <ContentSection title="Overview" body={caseStudy.overview} />
        )}
        {caseStudy.challenge && (
          <ContentSection title="Challenge" body={caseStudy.challenge} />
        )}
        {caseStudy.strategy && (
          <ContentSection
            title="The Bogues Group Approach"
            body={caseStudy.strategy}
          />
        )}
        {caseStudy.execution && (
          <ContentSection title="Execution" body={caseStudy.execution} />
        )}
        {caseStudy.results && (
          <ContentSection title="Impact Snapshot" body={caseStudy.results} />
        )}

        {caseStudy.testimonial && (
          <section className="rounded-2xl border-l-4 border-gold bg-gray-50 px-8 py-8">
            <blockquote className="font-heading text-xl italic leading-relaxed text-navy md:text-2xl">
              &ldquo;{caseStudy.testimonial}&rdquo;
            </blockquote>
            {caseStudy.testimonial_author && (
              <p className="mt-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
                {caseStudy.testimonial_author}
              </p>
            )}
          </section>
        )}

        <section className="pt-2">
          <CaseStudyCtaButton
            label={caseStudy.cta_label}
            url={caseStudy.cta_url}
          />
        </section>

        {caseStudy.pdf_url && <CaseStudyPdfDownload slug={caseStudy.slug} />}

        {caseStudy.video_url && (
          <section>
            <div className="mb-6 h-1 w-12 rounded-full bg-gold" />
            <h2 className="font-heading text-2xl font-bold text-navy md:text-3xl">
              Video
            </h2>
            <div className="mt-6">
              <VimeoEmbed
                videoUrl={caseStudy.video_url}
                title={caseStudy.title}
              />
            </div>
          </section>
        )}
      </article>
      {hasTestimonial && (
        <JsonLd
          data={buildReviewSchema({
            testimonial: caseStudy.testimonial!,
            testimonialAuthor: caseStudy.testimonial_author!,
            serviceName: caseStudy.title,
            pageUrl: `https://www.boguesgroup.com/case-studies/${caseStudy.slug}`,
          })}
        />
      )}
    </div>
  );
}