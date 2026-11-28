"use client";

import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useFindArticleBySlugQuery,
  useRecordArticleViewMutation
} from "@/store/services/article.service";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Eye,
  HelpCircle,
  Share2,
  Sparkles,
  User as UserIcon
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface ArticleDetailPageProps {
  slug: string;
}

export const ArticleDetailPage = ({ slug }: ArticleDetailPageProps) => {
  const locale = useLocale();
  const t = useTranslations("Articles");
  const tShared = useTranslations("ServicesShared");

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Fetch article detail
  const { data: response, isLoading, isError } = useFindArticleBySlugQuery({
    slug,
    language: locale
  });

  const [recordView] = useRecordArticleViewMutation();

  const article = response?.data;

  // Selected translation matching current locale or first available
  const translation =
    article?.translations?.find((tr) => tr.language_code === locale) ||
    article?.translations?.[0];

  // Record view once loaded
  useEffect(() => {
    if (article?.id) {
      recordView(article.id).catch(() => {});
    }
  }, [article?.id, recordView]);

  const title = translation?.title || article?.seo?.title || "Article";
  const content = translation?.content || "";
  const excerpt = translation?.excerpt || "";
  const readingTime = translation?.reading_time_minutes || 3;
  const thumbnail = article?.thumbnail || translation?.og_image || "/images/bali-destination.jpg";
  const categoryName = article?.category?.name || "Travel Insights";
  const authorName = article?.author?.name || "PacificTravelindo Team";
  const keyTakeaways = translation?.key_takeaways || [];
  const faqs = translation?.faq || [];
  const ctaLabel = translation?.cta_label;
  const ctaUrl = translation?.cta_url;

  const formattedDate = article?.published_at
    ? new Date(article.published_at).toLocaleDateString(
        locale === "id" ? "id-ID" : locale === "tr" ? "tr-TR" : "en-US",
        {
          year: "numeric",
          month: "long",
          day: "numeric"
        }
      )
    : "";

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success(t("linkCopied") || "Link copied to clipboard!");
    }
  };

  const shareOnWhatsApp = () => {
    if (typeof window !== "undefined") {
      const url = encodeURIComponent(window.location.href);
      const text = encodeURIComponent(title);
      window.open(`https://api.whatsapp.com/send?text=${text}%20${url}`, "_blank");
    }
  };

  const shareOnTwitter = () => {
    if (typeof window !== "undefined") {
      const url = encodeURIComponent(window.location.href);
      const text = encodeURIComponent(title);
      window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, "_blank");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 md:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
          <Skeleton className="h-6 w-36 rounded-lg" />
          <Skeleton className="h-10 w-3/4 rounded-xl" />
          <div className="flex gap-4">
            <Skeleton className="h-5 w-28 rounded-md" />
            <Skeleton className="h-5 w-24 rounded-md" />
          </div>
          <Skeleton className="aspect-[16/9] w-full rounded-3xl" />
          <div className="space-y-3 pt-6">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-4 shadow-xs">
          <HelpCircle className="h-8 w-8" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
          {t("articleNotFound") || "Article Not Found"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
          {t("articleNotFoundDesc") ||
            "The article you are looking for may have been moved, unpublished, or the link is incorrect."}
        </p>
        <Link
          href={`/${locale}/articles`}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-blue-600/30 transition-all hover:bg-blue-700 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("backToArticles") || "Back to All Articles"}</span>
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-slate-50/50 pb-24 pt-6 md:pt-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6">
          <Link href={`/${locale}`} className="hover:text-blue-600 transition-colors">
            {tShared("back") || "Home"}
          </Link>
          <span>/</span>
          <Link href={`/${locale}/articles`} className="hover:text-blue-600 transition-colors">
            {t("catalogTitle") || "Articles"}
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold truncate max-w-[200px] sm:max-w-xs">
            {title}
          </span>
        </div>

        {/* Back Link */}
        <Link
          href={`/${locale}/articles`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("backToArticles") || "Back to Articles"}</span>
        </Link>

        {/* Article Header Card */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-10 shadow-xs mb-8">
          {/* Category & Tag Badge */}
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-flex items-center rounded-lg bg-blue-50 border border-blue-200/80 px-3 py-1 text-xs font-bold text-blue-700">
              {categoryName}
            </span>
            {article.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-orange-50 border border-orange-200 px-3 py-1 text-xs font-bold text-orange-700">
                <Sparkles className="h-3 w-3 text-orange-500" />
                <span>Featured</span>
              </span>
            )}
          </div>

          {/* Article Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug mb-5">
            {title}
          </h1>

          {/* Lead Excerpt */}
          {excerpt && (
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal mb-6 pb-6 border-b border-slate-100">
              {excerpt}
            </p>
          )}

          {/* Meta bar: Author, Date, Reading Time, Views & Social Shares */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
                <UserIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">{authorName}</p>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                  {formattedDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{formattedDate}</span>
                    </span>
                  )}
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{readingTime} min read</span>
                  </span>
                  {article.view_count > 0 && (
                    <>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        <span>{article.view_count} views</span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Share buttons */}
            <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 mr-1">
                <Share2 className="h-3.5 w-3.5" />
                <span>Share:</span>
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                title="Copy Link"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={shareOnWhatsApp}
                title="Share to WhatsApp"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer text-xs font-bold"
              >
                WA
              </button>
              <button
                type="button"
                onClick={shareOnTwitter}
                title="Share to Twitter / X"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer text-xs font-bold"
              >
                𝕏
              </button>
            </div>
          </div>
        </div>

        {/* Featured Cover Image */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl bg-slate-100 shadow-sm mb-10 border border-slate-200/80">
          <ImageWithFallback
            src={thumbnail}
            alt={title}
            fill
            className="object-cover"
            priority
            fallbackSrc="/images/bali-destination.jpg"
          />
        </div>

        {/* Key Takeaways Box (if present) */}
        {keyTakeaways.length > 0 && (
          <div className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/50 p-6 sm:p-8 shadow-xs mb-10">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-blue-600" />
              <span>{t("keyTakeaways") || "Key Takeaways"}</span>
            </h3>
            <ul className="space-y-2.5">
              {keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Article HTML Content */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-10 shadow-xs mb-10">
          {content ? (
            <div
              className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-h2:text-2xl prose-h3:text-xl prose-p:text-slate-600 prose-p:leading-relaxed prose-a:text-blue-600 prose-a:underline hover:prose-a:text-blue-700 prose-img:rounded-2xl prose-strong:text-slate-900"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : (
            <p className="text-sm text-slate-500 italic">No content provided for this article.</p>
          )}
        </div>

        {/* FAQ Section (if present) */}
        {faqs.length > 0 && (
          <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-10 shadow-xs mb-10 space-y-4">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-4">
              {t("frequentlyAskedQuestions") || "Frequently Asked Questions"}
            </h3>
            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/50 transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between p-4 sm:p-5 text-left text-xs sm:text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      <span className="pr-4">{faq.question}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200",
                          isOpen ? "rotate-180 text-blue-600" : ""
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                        <p className="pt-3">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CTA Banner (if cta_label & cta_url are configured) */}
        {ctaLabel && ctaUrl && (
          <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 sm:p-10 text-white shadow-xl shadow-blue-600/20 mb-10 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                {t("readyToTravel") || "Ready for Your Next Journey?"}
              </h3>
              <p className="text-xs sm:text-sm text-blue-100 max-w-lg leading-relaxed">
                {t("ctaDescription") ||
                  "Discover handpicked packages, seamless flight bookings, and unforgettable travel experiences with PacificTravelindo."}
              </p>
            </div>
            <Link
              href={ctaUrl.startsWith("http") ? ctaUrl : `/${locale}${ctaUrl}`}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-6 py-3.5 text-xs sm:text-sm font-bold text-blue-700 shadow-md transition-all hover:bg-slate-100 active:scale-95 cursor-pointer"
            >
              {ctaLabel}
            </Link>
          </div>
        )}

        {/* Bottom Back Button */}
        <div className="flex justify-center pt-4">
          <Link
            href={`/${locale}/articles`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-xs sm:text-sm font-bold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition-all active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t("backToArticles") || "Back to All Articles"}</span>
          </Link>
        </div>
      </div>
    </article>
  );
};
