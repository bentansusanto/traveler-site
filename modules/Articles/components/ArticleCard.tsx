"use client";

import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { ArrowRight, Calendar, Clock, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { Article } from "../types";

interface ArticleCardProps {
  article: Article;
  locale: string;
}

export const ArticleCard = ({ article, locale }: ArticleCardProps) => {
  // Select translation for current locale, falling back to first available
  const translation =
    article.translations?.find((tr) => tr.language_code === locale) ||
    article.translations?.[0];

  const title = translation?.title || "Untitled Article";
  const slug = translation?.slug || article.id;
  const excerpt = translation?.excerpt || "";
  const readingTime = translation?.reading_time_minutes || 3;
  const thumbnail = article.thumbnail || translation?.og_image || "/images/bali-destination.jpg";
  const categoryName = article.category?.name || "Travel Insights";
  const authorName = article.author?.name || "PacificTravelindo Team";

  const formattedDate = article.published_at
    ? new Date(article.published_at).toLocaleDateString(
        locale === "id" ? "id-ID" : locale === "tr" ? "tr-TR" : "en-US",
        {
          year: "numeric",
          month: "short",
          day: "numeric"
        }
      )
    : new Date(article.created_at).toLocaleDateString(
        locale === "id" ? "id-ID" : locale === "tr" ? "tr-TR" : "en-US",
        {
          year: "numeric",
          month: "short",
          day: "numeric"
        }
      );

  return (
    <Link
      href={`/${locale}/articles/${slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/80 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-slate-200/60"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <ImageWithFallback
          src={thumbnail}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          fallbackSrc="/images/bali-destination.jpg"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Floating Category Badge */}
        <div className="absolute top-3 left-3 inline-flex items-center rounded-lg bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-blue-700 shadow-xs border border-white/40">
          <span>{categoryName}</span>
        </div>

        {article.is_featured && (
          <div className="absolute top-3 right-3 inline-flex items-center rounded-lg bg-orange-500/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
            <span>Featured</span>
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Meta Info: Date and Reading Time */}
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-400 mb-2.5">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{formattedDate}</span>
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>{readingTime} min read</span>
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
          {title}
        </h3>

        {/* Excerpt */}
        {excerpt && (
          <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed mb-4">
            {excerpt}
          </p>
        )}

        {/* Footer info: Author & Arrow */}
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold">
              <UserIcon className="h-3.5 w-3.5" />
            </div>
            <span className="text-xs font-medium text-slate-600 truncate">{authorName}</span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:text-blue-700 transition-colors shrink-0">
            <span>Read</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
};
