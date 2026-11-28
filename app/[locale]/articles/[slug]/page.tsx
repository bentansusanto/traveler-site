import { TravelerLayout } from "@/components/layout/traveler-layout/TravelerLayout";
import { generateMeta } from "@/lib/utils";
import { ArticleDetailPage } from "@/modules/Articles/Details";
import { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "id" }, { locale: "tr" }];
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const isId = locale === "id";
  const isTr = locale === "tr";

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://staging-api.pacifictravelindo.com/api/v1";
    const res = await fetch(`${apiUrl}/articles/slug/${slug}?language=${locale}`, {
      next: { revalidate: 60 }
    });
    if (res.ok) {
      const data = await res.json();
      const article = data?.data;
      const translation =
        article?.translations?.find((tr: any) => tr.language_code === locale) ||
        article?.translations?.[0];

      if (translation) {
        return generateMeta({
          title: translation.meta_title || `${translation.title} - PacificTravelindo`,
          description:
            translation.meta_description ||
            translation.excerpt ||
            "Baca panduan wisata eksklusif dari PacificTravelindo.",
          keywords: translation.keywords || ["travel", "blog", "articles", "pacifictravelindo"]
        });
      }
    }
  } catch (e) {
    // fallback below
  }

  return generateMeta({
    title: isId
      ? "PacificTravelindo - Artikel & Panduan Wisata"
      : isTr
      ? "PacificTravelindo - Gezi Makalesi ve Rehberi"
      : "PacificTravelindo - Travel Article & Guide",
    description: isId
      ? "Temukan tips perjalanan dan rekomendasi destinasi terbaik dari PacificTravelindo."
      : isTr
      ? "PacificTravelindo ile seyahat ipuçları ve en iyi tatil rehberlerini keşfedin."
      : "Explore expert travel tips and best destination guides with PacificTravelindo.",
    keywords: ["travel", "article", "blog", "pacifictravelindo"]
  });
}

export default async function ArticleDetailRoutePage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  return (
    <TravelerLayout hideLayoutOnMobile={true}>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs text-slate-500">
            Loading article details...
          </div>
        }
      >
        <ArticleDetailPage slug={slug} />
      </Suspense>
    </TravelerLayout>
  );
}
