export interface NewsArticle {
  id: string;
  slug: string;
  kategori: string;
  filterCat: "penelitian" | "pengabdian" | "kkn";
  tanggal: string;
  penulis: string;
  views: number;
  judul: string;
  ringkasan: string;
  isi: string[];
  page: number;
  linkScholar?: string;
  linkPdf?: string;
}

export const NEWS_ARTICLES: NewsArticle[] = [];

export function getNewsBySlug(slug: string): NewsArticle | undefined {
  return NEWS_ARTICLES.find(
    (item) => item.slug.toLowerCase() === slug.toLowerCase() || item.id.toLowerCase() === slug.toLowerCase()
  );
}

export function getRelatedNews(currentId: string, limit = 4): NewsArticle[] {
  return NEWS_ARTICLES.filter((item) => item.id !== currentId).slice(0, limit);
}

