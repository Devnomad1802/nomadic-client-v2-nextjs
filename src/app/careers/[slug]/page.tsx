import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCareersJob } from "@/utils/serverFetch";
import JobDetail from "@/PageComponents/JobDetail";

type Props = { params: Promise<{ slug: string }> };

const SITE = "https://www.nomadictownies.com";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const res = await getCareersJob(slug);
  const job = res?.data;
  if (!job) {
    // Unknown/unpublished → do not index.
    return { title: "Careers | Nomadic Townies", robots: { index: false, follow: true } };
  }
  const open = job.status === "published" && (!job.applicationDeadline || new Date() <= new Date(job.applicationDeadline));
  const url = `${SITE}/careers/${job.slug}`;
  const title = job.seoTitle || `${job.title} — Careers | Nomadic Townies`;
  const description = job.seoDescription || job.summary || "";
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: open ? undefined : { index: false, follow: true },
    openGraph: { type: "website", url, siteName: "Nomadic Townies", title, description },
    twitter: { card: "summary", title, description },
  };
}

// JobPosting structured data — only for a genuine, published, non-expired job.
function jsonLd(job: any) {
  const data: any = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description || job.summary || "",
    datePosted: job.publishedAt || job.createdAt,
    employmentType: job.employmentType || undefined,
    hiringOrganization: { "@type": "Organization", name: "Nomadic Townies", sameAs: SITE },
    jobLocationType: job.workMode === "Remote" ? "TELECOMMUTE" : undefined,
    applicantLocationRequirements: job.location ? { "@type": "Country", name: job.location } : undefined,
  };
  if (job.applicationDeadline) data.validThrough = job.applicationDeadline;
  // No fabricated salary: only emit baseSalary if a structured value existed (we don't invent one).
  return data;
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const res = await getCareersJob(slug);
  const job = res?.data;
  if (!job) notFound(); // draft/closed/unknown never render publicly

  const open = job.status === "published" && (!job.applicationDeadline || new Date() <= new Date(job.applicationDeadline));
  return (
    <>
      {open && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(job)) }} />}
      <JobDetail job={job} />
    </>
  );
}
