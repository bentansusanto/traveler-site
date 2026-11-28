"use client";

import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useFindAllArticlesQuery,
  useFindArticleBySlugQuery,
  useRecordArticleViewMutation
} from "@/store/services/article.service";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Eye,
  Heart,
  HelpCircle,
  MessageCircle,
  Newspaper,
  Share2,
  Sparkles,
  TrendingUp,
  User as UserIcon
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArticleCard } from "../components/ArticleCard";

interface ArticleDetailPageProps {
  slug: string;
}

export const ArticleDetailPage = ({ slug }: ArticleDetailPageProps) => {
  const locale = useLocale();
  const t = useTranslations("Articles");
  const tShared = useTranslations("ServicesShared");

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [likesCount, setLikesCount] = useState<number>(42);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);

  // Fetch article detail
  const { data: response, isLoading, isError } = useFindArticleBySlugQuery({
    slug,
    language: locale
  });

  // Fetch more articles for the sticky sidebar & footer
  const { data: moreArticlesResponse } = useFindAllArticlesQuery({
    limit: 6,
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
  const readingTime = translation?.reading_time_minutes || 4;
  const thumbnail = article?.thumbnail || translation?.og_image || "/images/bali-destination.jpg";
  const categoryName = article?.category?.name || "Travel";
  const authorName = article?.author?.name || "PacificTravelindo Editorial";
  const keyTakeaways = translation?.key_takeaways || [];
  const faqs = translation?.faq || [];
  const tags = translation?.keywords || ["Travel", "Guides", "Destination", "Holiday"];
  const ctaLabel = translation?.cta_label;
  const ctaUrl = translation?.cta_url;

  const formattedDate = article?.published_at
    ? new Date(article.published_at).toLocaleDateString(
        locale === "id" ? "id-ID" : locale === "tr" ? "tr-TR" : "en-US",
        {
          year: "numeric",
          month: "short",
          day: "numeric"
        }
      )
    : new Date().toLocaleDateString(
        locale === "id" ? "id-ID" : locale === "tr" ? "tr-TR" : "en-US",
        {
          year: "numeric",
          month: "short",
          day: "numeric"
        }
      );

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

  const handleLike = () => {
    if (!hasLiked) {
      setLikesCount((prev) => prev + 1);
      setHasLiked(true);
      toast.success("Thank you for reading!");
    } else {
      setLikesCount((prev) => prev - 1);
      setHasLiked(false);
    }
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    toast.info(!isBookmarked ? "Article saved to reading list" : "Article removed from reading list");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white pt-32 sm:pt-36 md:pt-40 pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-12 justify-between">
            <div className="w-full lg:max-w-[780px] space-y-6 flex-1">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <div className="flex items-center gap-3 py-3 border-y border-slate-100">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
              <div className="space-y-4 pt-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            </div>
            <div className="hidden lg:block w-[340px] space-y-6">
              <Skeleton className="h-28 w-full rounded-2xl" />
              <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="min-h-screen bg-white pt-36 sm:pt-40 pb-24 flex flex-col items-center justify-center px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-600 mb-4">
          <HelpCircle className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          {t("articleNotFound") || "Article Not Found"}
        </h1>
        <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
          {t("articleNotFoundDesc") ||
            "The story you are looking for may have been moved, unpublished, or the link is incorrect."}
        </p>
        <Link
          href={`/${locale}/articles`}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white transition-all hover:bg-slate-800 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("backToArticles") || "Back to All Articles"}</span>
        </Link>
      </div>
    );
  }

  // Filter out current article for sidebar and footer recommendations
  const otherArticles = (moreArticlesResponse?.data || []).filter((a) => a.id !== article.id);
  const sidebarArticles = otherArticles.slice(0, 4);
  const footerArticles = otherArticles.slice(0, 3);

  return (
    <div className="min-h-screen bg-white text-slate-900 pt-32 sm:pt-36 md:pt-40 pb-24">
      {/* 2-Column Responsive Container (Expanded Width) */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:gap-10 xl:gap-14 justify-between items-start">
          {/* ─── Left Main Column: Expanded Article (~780px) ─── */}
          <article className="w-full lg:max-w-[780px] min-w-0 flex-1">
            {/* Subtle Category Pill & Navigation */}
            <div className="flex items-center justify-between mb-4">
              <Link
                href={`/${locale}/articles`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t("catalogTitle") || "Articles"}</span>
              </Link>

              <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {categoryName}
              </span>
            </div>

            {/* Medium Editorial Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-[44px] font-extrabold tracking-tight text-slate-950 leading-[1.18] mb-4">
              {title}
            </h1>

            {/* Medium Subtitle / Excerpt */}
            {excerpt && (
              <p className="text-lg sm:text-xl text-slate-500 font-normal leading-relaxed mb-7">
                {excerpt}
              </p>
            )}

            {/* Medium Signature Author Byline Bar */}
            <div className="flex items-center justify-between py-4 border-t border-slate-150">
              <div className="flex items-center gap-3.5">
                {/* Author Avatar Circle */}
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
                  <UserIcon className="h-5 w-5 text-slate-600" />
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 hover:underline cursor-pointer">
                      {authorName}
                    </span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs font-medium text-blue-600 hover:underline cursor-pointer">
                      PacificTravelindo
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                    <span>{readingTime} min read</span>
                    <span>·</span>
                    <span>{formattedDate}</span>
                    {article.view_count > 0 && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          <span>{article.view_count}</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Bookmark action */}
              <button
                type="button"
                onClick={handleBookmark}
                title={isBookmarked ? "Saved" : "Save article"}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer",
                  isBookmarked
                    ? "text-blue-600 bg-blue-50"
                    : "text-slate-400 hover:text-slate-800 hover:bg-slate-100"
                )}
              >
                <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} />
              </button>
            </div>

            {/* Medium Interaction & Share Bar (Top) */}
            <div className="flex items-center justify-between py-3 border-y border-slate-150 mb-8 text-xs text-slate-500">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={handleLike}
                  className={cn(
                    "inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer",
                    hasLiked ? "text-rose-600" : "hover:text-slate-900"
                  )}
                >
                  <Heart className={cn("h-4 w-4", hasLiked && "fill-current")} />
                  <span>{likesCount}</span>
                </button>

                <span className="inline-flex items-center gap-1.5 font-medium text-slate-400">
                  <MessageCircle className="h-4 w-4" />
                  <span>Discussion</span>
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  title="Copy Link"
                  className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer rounded-md hover:bg-slate-100"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={shareOnWhatsApp}
                  title="Share via WhatsApp"
                  className="p-1.5 text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer rounded-md hover:bg-slate-100 text-xs font-bold"
                >
                  WA
                </button>
                <button
                  type="button"
                  onClick={shareOnTwitter}
                  title="Share on X / Twitter"
                  className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer rounded-md hover:bg-slate-100 text-xs font-bold"
                >
                  𝕏
                </button>
              </div>
            </div>

            {/* Medium Hero Image (Expansive) */}
            <figure className="mb-10">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-2xl bg-slate-100 shadow-xs">
                <ImageWithFallback
                  src={thumbnail}
                  alt={title}
                  fill
                  className="object-cover"
                  priority
                  fallbackSrc="/images/bali-destination.jpg"
                />
              </div>
              <figcaption className="mt-2.5 text-center text-xs text-slate-400 font-normal italic">
                Photo credit: PacificTravelindo Travel Collection
              </figcaption>
            </figure>

            {/* Key Takeaways Editorial Callout Box */}
            {keyTakeaways.length > 0 && (
              <aside className="my-8 rounded-2xl border-l-4 border-blue-600 bg-slate-50/80 p-5 sm:p-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  <span>{t("keyTakeaways") || "Key Takeaways"}</span>
                </h3>
                <ul className="space-y-2">
                  {keyTakeaways.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 leading-relaxed">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </aside>
            )}

            {/* Medium Editorial Body Typography */}
            <div className="article-body">
              {content ? (
                <div
                  className="prose prose-lg max-w-none prose-slate prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-slate-950 prose-h2:text-2xl prose-h2:sm:text-3xl prose-h2:mt-12 prose-h2:mb-4 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3 prose-p:text-slate-800 prose-p:text-[18px] prose-p:leading-[1.8] prose-p:my-6 prose-a:text-blue-600 prose-a:underline hover:prose-a:text-blue-800 prose-blockquote:border-l-2 prose-blockquote:border-slate-900 prose-blockquote:pl-5 prose-blockquote:italic prose-blockquote:text-xl prose-blockquote:text-slate-800 prose-img:rounded-xl prose-img:my-8 prose-strong:text-slate-950 prose-li:text-[18px] prose-li:leading-[1.8] prose-li:text-slate-800"
                  dangerouslySetInnerHTML={{ __html: content }}
                />
              ) : (
                <p className="text-base text-slate-500 italic my-6">
                  Story content is currently being prepared for this guide.
                </p>
              )}
            </div>

            {/* FAQ Section (Editorial Minimal Accordion) */}
            {faqs.length > 0 && (
              <section className="mt-14 pt-8 border-t border-slate-150">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-6">
                  {t("frequentlyAskedQuestions") || "Frequently Asked Questions"}
                </h2>
                <div className="space-y-3">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx} className="border-b border-slate-150 pb-3">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between py-3 text-left font-semibold text-slate-900 hover:text-blue-600 transition-colors cursor-pointer text-base"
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
                          <div className="pb-3 text-sm text-slate-600 leading-relaxed">
                            <p>{faq.answer}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Medium-style Article Topic Tags */}
            {tags.length > 0 && (
              <div className="mt-12 pt-6 border-t border-slate-150">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="rounded-full bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Medium Interaction & Share Bar (Bottom) */}
            <div className="flex items-center justify-between py-4 my-8 border-y border-slate-150 text-xs text-slate-500">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={handleLike}
                  className={cn(
                    "inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer",
                    hasLiked ? "text-rose-600" : "hover:text-slate-900"
                  )}
                >
                  <Heart className={cn("h-4 w-4", hasLiked && "fill-current")} />
                  <span>{likesCount} claps</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  title="Copy Link"
                  className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer rounded-md hover:bg-slate-100"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={shareOnWhatsApp}
                  title="Share via WhatsApp"
                  className="p-1.5 text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer rounded-md hover:bg-slate-100 text-xs font-bold"
                >
                  WA
                </button>
                <button
                  type="button"
                  onClick={shareOnTwitter}
                  title="Share on X / Twitter"
                  className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer rounded-md hover:bg-slate-100 text-xs font-bold"
                >
                  𝕏
                </button>
                <button
                  type="button"
                  onClick={handleBookmark}
                  title={isBookmarked ? "Saved" : "Save story"}
                  className="p-1.5 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer rounded-md hover:bg-slate-100"
                >
                  <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current text-blue-600")} />
                </button>
              </div>
            </div>

            {/* Medium-style Author Bio Card */}
            <section className="my-10 rounded-2xl bg-slate-50 p-6 sm:p-7 border border-slate-150 flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-slate-800 font-bold border border-slate-200 shadow-2xs">
                <UserIcon className="h-7 w-7 text-slate-600" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">{authorName}</h3>
                  <span className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer">
                    Follow author
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Official travel consultant and editorial writer at PacificTravelindo. Sharing in-depth itineraries, destination breakdowns, and practical guidance for unforgettable journeys worldwide.
                </p>
              </div>
            </section>

            {/* Editorial CTA Box (Seamless) */}
            {ctaLabel && ctaUrl && (
              <aside className="my-10 rounded-2xl bg-slate-900 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="space-y-1.5 text-center sm:text-left">
                  <h3 className="text-lg font-bold tracking-tight">
                    {t("readyToTravel") || "Ready to Experience This Destination?"}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed">
                    {t("ctaDescription") ||
                      "Book verified tour packages, flight tickets, and visa assistance with PacificTravelindo."}
                  </p>
                </div>
                <Link
                  href={ctaUrl.startsWith("http") ? ctaUrl : `/${locale}${ctaUrl}`}
                  className="inline-flex shrink-0 items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-blue-600/30 transition-all hover:bg-blue-500 active:scale-95 cursor-pointer"
                >
                  {ctaLabel}
                </Link>
              </aside>
            )}
          </article>

          {/* ─── Right Column: Sticky Sidebar with "More Articles" (Medium Style) ─── */}
          <aside className="hidden lg:block w-[320px] xl:w-[360px] shrink-0 sticky top-32 lg:top-36 space-y-8 pl-8 border-l border-slate-150">
            {/* Author Sidebar Mini Card */}
            <div className="space-y-3 pb-6 border-b border-slate-150">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-100">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{authorName}</h4>
                  <p className="text-[11px] text-slate-400">PacificTravelindo Editorial</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Expert tips, curated travel stories, and local destination insights for curious travelers.
              </p>
              <div className="pt-1">
                <Link
                  href={`/${locale}/articles`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <span>Explore all articles</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {/* More Articles List Widget */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <span>More Stories</span>
                </h3>
                <Link
                  href={`/${locale}/articles`}
                  className="text-[11px] font-semibold text-slate-400 hover:text-blue-600 transition-colors"
                >
                  See all
                </Link>
              </div>

              {sidebarArticles.length > 0 ? (
                <div className="space-y-5">
                  {sidebarArticles.map((item) => {
                    const itemTr =
                      item.translations?.find((tr) => tr.language_code === locale) ||
                      item.translations?.[0];
                    const itemTitle = itemTr?.title || "Article";
                    const itemSlug = itemTr?.slug || item.id;
                    const itemThumb =
                      item.thumbnail || itemTr?.og_image || "/images/bali-destination.jpg";
                    const itemCategory = item.category?.name || "Travel";
                    const itemReadTime = itemTr?.reading_time_minutes || 3;

                    return (
                      <Link
                        key={item.id}
                        href={`/${locale}/articles/${itemSlug}`}
                        className="group flex items-start gap-3.5 transition-all"
                      >
                        <div className="flex-1 min-w-0 space-y-1">
                          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
                            {itemCategory}
                          </span>
                          <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
                            {itemTitle}
                          </h4>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{itemReadTime} min read</span>
                          </span>
                        </div>

                        {/* Mini Thumbnail */}
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          <ImageWithFallback
                            src={itemThumb}
                            alt={itemTitle}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                            fallbackSrc="/images/bali-destination.jpg"
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center">
                  <p className="text-xs text-slate-400">More stories coming soon</p>
                </div>
              )}
            </div>

            {/* Quick Topic Tags in Sidebar */}
            <div className="pt-4 border-t border-slate-150 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Popular Topics
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {["Istanbul", "Cappadocia", "Visa Guide", "Holiday", "Hotels", "Food Tour"].map(
                  (topic, idx) => (
                    <Link
                      key={idx}
                      href={`/${locale}/articles?search=${encodeURIComponent(topic)}`}
                      className="rounded-full bg-slate-100 hover:bg-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600 transition-colors"
                    >
                      {topic}
                    </Link>
                  )
                )}
              </div>
            </div>

            {/* Quick Trip Planning Widget */}
            <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/60 p-5 border border-blue-100 space-y-2">
              <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                <span>PacificTravelindo</span>
              </span>
              <h4 className="text-sm font-bold text-slate-900 leading-snug">
                Need travel advice for this destination?
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Connect with our certified travel specialists for personalized itineraries.
              </p>
              <div className="pt-1">
                <Link
                  href={`/${locale}/tour-holiday-religion`}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700 transition-all"
                >
                  Explore Tour Packages
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Medium "More from PacificTravelindo" (Footer Stories on Mobile & Desktop) */}
      {footerArticles.length > 0 && (
        <aside className="mt-16 pt-16 bg-slate-50 border-t border-slate-200/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                More from PacificTravelindo
              </h2>
              <Link
                href={`/${locale}/articles`}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <span>See all stories</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {footerArticles.map((relArticle) => (
                <ArticleCard key={relArticle.id} article={relArticle} locale={locale} />
              ))}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
