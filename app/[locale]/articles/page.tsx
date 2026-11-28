import { TravelerLayout } from "@/components/layout/traveler-layout/TravelerLayout";
import { generateMeta } from "@/lib/utils";
import { ArticlesPage } from "@/modules/Articles";
import { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "id" }, { locale: "tr" }];
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isId = locale === "id";
  const isTr = locale === "tr";

  return generateMeta({
    title: isId
      ? "PacificTravelindo - Artikel & Blog Wisata Inspiratif"
      : isTr
      ? "PacificTravelindo - Gezi Rehberi, Blog ve Seyahat İpuçları"
      : "PacificTravelindo - Travel Blog, Guides & Destination Insights",
    description: isId
      ? "Kumpulan artikel, tips traveling praktis, rekomendasi destinasi wisata halal, panduan visa, dan wawasan liburan bersama PacificTravelindo."
      : isTr
      ? "Türkiye ve dünyadan seyahat rotaları, vize rehberleri, kültür turları ve en güncel tatil ipuçları PacificTravelindo blogunda."
      : "Explore expert travel guides, holiday tips, visa procedures, and inspiring destination stories curated by PacificTravelindo.",
    keywords: [
      "travel blog",
      "artikel wisata",
      "blog traveling",
      "tips liburan",
      "panduan wisata",
      "gezi rehberi",
      "pacifictravelindo"
    ]
  });
}

export default async function ArticlesRoutePage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <TravelerLayout hideLayoutOnMobile={true}>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs text-slate-500">
            Loading articles...
          </div>
        }
      >
        <ArticlesPage />
      </Suspense>
    </TravelerLayout>
  );
}
