import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseQuery";

export interface ArticleCategory {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  order_index: number;
  created_at?: string;
  updated_at?: string;
}

export interface ArticleFaqItem {
  question: string;
  answer: string;
}

export interface ArticleTranslation {
  id?: string;
  language_code: string;
  title: string;
  slug: string;
  url?: string;
  excerpt?: string | null;
  content?: string;
  meta_title?: string | null;
  meta_description?: string | null;
  focus_keyword?: string | null;
  keywords?: string[];
  og_image?: string | null;
  og_image_alt?: string | null;
  canonical_url?: string | null;
  faq?: ArticleFaqItem[];
  key_takeaways?: string[];
  reading_time_minutes?: number;
  cta_label?: string | null;
  cta_url?: string | null;
}

export interface Article {
  id: string;
  category_id: string | null;
  category?: ArticleCategory | null;
  country_id?: string | null;
  state_id?: string | null;
  country?: { id: string; name: string } | null;
  state?: { id: string; name: string } | null;
  author_id?: string | null;
  author?: { id: string; name: string; email?: string } | null;
  thumbnail?: string | null;
  status: "draft" | "published" | "archived";
  published_at?: string | null;
  is_featured: boolean;
  no_index: boolean;
  view_count: number;
  translations: ArticleTranslation[];
  created_at: string;
  updated_at: string;
}

export interface ArticlesFilterParams {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: string;
  tag?: string;
  sort_by?: "published_at" | "view_count" | "created_at";
  sort_order?: "ASC" | "DESC";
  language?: string;
}

export interface ArticlesResponse {
  message: string;
  data: Article[];
  meta?: {
    page: number;
    limit: number;
    totalData: number;
    totalPage: number;
  };
}

export interface ArticleDetailResponse {
  message: string;
  data: Article;
}

export interface ArticleCategoriesResponse {
  message: string;
  data: ArticleCategory[];
}

export const articleService = createApi({
  reducerPath: "articleService",
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    findAllArticles: builder.query<ArticlesResponse, ArticlesFilterParams | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.set("page", String(params.page));
        if (params?.limit) queryParams.set("limit", String(params.limit));
        if (params?.search) queryParams.set("search", params.search);
        if (params?.category_id && params.category_id !== "all") {
          queryParams.set("category_id", params.category_id);
        }
        if (params?.tag) queryParams.set("tag", params.tag);
        if (params?.sort_by) queryParams.set("sort_by", params.sort_by);
        if (params?.sort_order) queryParams.set("sort_order", params.sort_order);
        if (params?.language) queryParams.set("language", params.language);

        const qs = queryParams.toString();
        return {
          url: `/articles${qs ? `?${qs}` : ""}`,
          method: "GET"
        };
      }
    }),
    findArticleBySlug: builder.query<ArticleDetailResponse, { slug: string; language?: string }>({
      query: ({ slug, language }) => ({
        url: `/articles/slug/${slug}${language ? `?language=${language}` : ""}`,
        method: "GET"
      })
    }),
    findAllArticleCategories: builder.query<ArticleCategoriesResponse, void>({
      query: () => ({
        url: "/article-categories",
        method: "GET"
      })
    }),
    recordArticleView: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/articles/${id}/views`,
        method: "POST"
      })
    })
  })
});

export const {
  useFindAllArticlesQuery,
  useFindArticleBySlugQuery,
  useFindAllArticleCategoriesQuery,
  useRecordArticleViewMutation
} = articleService;
