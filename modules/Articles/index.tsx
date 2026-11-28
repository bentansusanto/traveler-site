"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import {
  useFindAllArticlesQuery,
  useFindAllArticleCategoriesQuery
} from "@/store/services/article.service";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  LayoutGrid,
  Newspaper,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArticleCard } from "./components/ArticleCard";

export { ArticleDetailPage } from "./Details";
export * from "./types";

export const ArticlesPage = () => {
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("Articles");
  const tShared = useTranslations("ServicesShared");

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category_id") || "all");
  const [sortBy, setSortBy] = useState<"published_at" | "view_count" | "created_at">(
    (searchParams.get("sort_by") as any) || "published_at"
  );
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get("page") || 1));
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Fetch articles from API
  const { data: articlesResponse, isLoading: isLoadingArticles } = useFindAllArticlesQuery({
    page: currentPage,
    limit: 12,
    search: searchQuery || undefined,
    category_id: activeCategory !== "all" ? activeCategory : undefined,
    sort_by: sortBy,
    sort_order: "DESC",
    language: locale
  });

  // Fetch categories from API
  const { data: categoriesResponse } = useFindAllArticleCategoriesQuery();

  const articles = articlesResponse?.data || [];
  const meta = articlesResponse?.meta || {
    page: 1,
    limit: 12,
    totalData: 0,
    totalPage: 1
  };

  const categories = categoriesResponse?.data || [];

  const sortOptions = [
    { id: "published_at", label: t("sortLatest"), icon: Sparkles },
    { id: "view_count", label: t("sortPopular"), icon: Flame },
    { id: "created_at", label: t("sortOldest"), icon: Calendar }
  ];

  const activeFilterCount =
    (activeCategory !== "all" ? 1 : 0) + (sortBy !== "published_at" ? 1 : 0) + (searchQuery ? 1 : 0);

  const handleResetFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setSortBy("published_at");
    setCurrentPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24">
      {/* Hero Banner Section */}
      <div className="relative min-h-[380px] md:min-h-[500px] w-full overflow-hidden bg-slate-900 flex flex-col justify-center">
        <Image
          src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=2000&q=80"
          alt="Articles and Travel Blog"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-black/50" />

        {/* Top Mobile Floating Bar */}
        <div className="absolute inset-x-0 top-4 z-20 flex items-center gap-3 px-4 md:hidden">
          <Link
            href={`/${locale}`}
            prefetch={true}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/90 text-slate-800 shadow-md backdrop-blur-md transition-transform active:scale-95"
            aria-label={tShared("back")}
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <form
            onSubmit={handleSearchSubmit}
            className="relative flex flex-1 items-center h-10 rounded-2xl bg-white/95 px-3.5 shadow-md backdrop-blur-md"
          >
            <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full bg-transparent text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-slate-400 hover:text-slate-600 ml-1 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
        </div>

        {/* Hero Content Center Wrapper */}
        <div className="relative mx-auto w-full max-w-7xl px-5 pt-20 pb-12 md:pt-36 md:pb-16 md:px-8 flex flex-col items-center text-center">
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md shadow-xs mb-4">
            <Sparkles className="h-3.5 w-3.5 text-orange-400" />
            <span>{t("badge")}</span>
          </div>

          {/* Main Title */}
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white drop-shadow-md max-w-3xl leading-tight">
            {t("heroTitle")}
          </h1>

          {/* Subtitle */}
          <p className="mt-3 md:mt-4 text-xs sm:text-base text-slate-200/90 max-w-xl font-normal leading-relaxed">
            {t("heroSubtitle")}
          </p>

          {/* Desktop Search Card Bar */}
          <div className="mt-8 hidden w-full max-w-2xl md:block">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center h-14 w-full rounded-2xl bg-white p-2 shadow-xl shadow-black/25 transition-all hover:shadow-2xl"
            >
              <div className="flex flex-1 items-center px-4">
                <Search className="h-5 w-5 text-slate-400 mr-3 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="w-full bg-transparent text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-slate-400 hover:text-slate-600 mr-2 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-6 text-xs font-bold text-white shadow-md shadow-blue-600/30 transition-all hover:bg-blue-700 active:scale-95 cursor-pointer"
              >
                <span>{tShared("searchBtn")}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 py-8 md:py-10">
        {/* Section Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200/80 pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {t("catalogTitle")}
              </h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 border border-blue-100">
                {tShared("showingResults", { count: meta.totalData })}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 font-normal">
              {t("catalogSubtitle")}
            </p>
          </div>

          {/* Controls: Filter & Sort */}
          <div className="flex items-center gap-2">
            {/* Desktop Category Pills */}
            <div className="hidden lg:flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-slate-200/80 shadow-2xs">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setCurrentPage(1);
                }}
                className={cn(
                  "px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer",
                  activeCategory === "all"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                )}
              >
                {t("allCategories")}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setCurrentPage(1);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer",
                    activeCategory === cat.id
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(true)}
              className="flex lg:hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-blue-600" />
              <span>{tShared("filterTitle")}</span>
              {activeFilterCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{tShared("reset")}</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Filter Badges Bar */}
        {(activeCategory !== "all" || sortBy !== "published_at" || searchQuery) && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {activeCategory !== "all" && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <BookOpen className="h-3.5 w-3.5" />
                <span>{categories.find((c) => c.id === activeCategory)?.name || activeCategory}</span>
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  className="text-blue-500 hover:text-blue-800 ml-0.5 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <span>&quot;{searchQuery}&quot;</span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-slate-400 hover:text-slate-700 ml-0.5 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-rose-600 hover:underline px-2 py-1 cursor-pointer"
            >
              {tShared("resetAll")}
            </button>
          </div>
        )}

        {/* Article Cards Grid or Empty / Loading State */}
        <div className="mt-8">
          {isLoadingArticles ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 space-y-4 shadow-xs"
                >
                  <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Skeleton className="h-3.5 w-20" />
                      <Skeleton className="h-3.5 w-16" />
                    </div>
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-3.5 w-full" />
                    <Skeleton className="h-3.5 w-2/3" />
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                </div>
              ))}
            </div>
          ) : articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} locale={locale} />
              ))}
            </div>
          ) : (
            /* Empty State Matching Other Service Catalogs */
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-xs">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-4 shadow-xs">
                <Newspaper className="h-8 w-8" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {t("emptyTitle")}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-500 max-w-sm leading-relaxed">
                {t("emptyDesc")}
              </p>

              {(searchQuery || activeCategory !== "all") && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:bg-blue-700 active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{tShared("resetFilter")}</span>
                </button>
              )}
            </div>
          )}

          {/* Pagination Controls */}
          {meta.totalPage > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-10 items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-1">
                {[...Array(meta.totalPage)].map((_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={cn(
                        "h-10 w-10 rounded-xl text-xs font-bold transition-all cursor-pointer",
                        currentPage === pageNum
                          ? "bg-blue-600 text-white shadow-xs"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={currentPage >= meta.totalPage}
                onClick={() => setCurrentPage((p) => Math.min(meta.totalPage, p + 1))}
                className="flex h-10 items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter & Sort Drawer */}
      <Drawer open={isFilterDrawerOpen} onOpenChange={setIsFilterDrawerOpen}>
        <DrawerContent className="p-5 max-h-[85vh] rounded-t-3xl">
          <DrawerHeader className="p-0 pb-4 border-b border-slate-100 flex items-center justify-between">
            <DrawerTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-blue-600" />
              <span>{tShared("filterTitle")}</span>
            </DrawerTitle>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                {tShared("reset")}
              </button>
            )}
          </DrawerHeader>

          <div className="py-4 space-y-5 overflow-y-auto">
            {/* Sort Section */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {tShared("filterSort")}
              </label>
              <div className="space-y-1.5">
                {sortOptions.map((opt) => {
                  const isSelected = sortBy === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id as any)}
                      className={cn(
                        "group flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-all text-left cursor-pointer",
                        isSelected
                          ? "bg-blue-600 text-white font-semibold shadow-xs"
                          : "text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={cn(
                            "h-3.5 w-3.5",
                            isSelected ? "text-white" : "text-slate-400"
                          )}
                        />
                        <span>{opt.label}</span>
                      </div>
                      {isSelected && <Check className="h-3.5 w-3.5 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Categories Section */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {tShared("categoriesTitle")}
              </label>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition-all text-left cursor-pointer",
                    activeCategory === "all"
                      ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80"
                      : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>{t("allCategories")}</span>
                  </div>
                </button>
                {categories.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition-all text-left cursor-pointer",
                        isActive
                          ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80"
                          : "text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>{cat.name}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(false)}
              className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-md shadow-blue-600/30 transition-all hover:bg-blue-700 active:scale-95 cursor-pointer"
            >
              {tShared("applyFilter")}
            </button>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};
