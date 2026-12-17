import { createContext, useContext, type ReactNode } from 'react';
import type { NewsContent } from './types';

const NewsContext = createContext<NewsContent | null>(null);

/** The page's News text (its language only), given on News pages by main.tsx and entry-server.tsx. */
export function NewsProvider({ news, children }: { news: NewsContent; children: ReactNode }) {
  return <NewsContext.Provider value={news}>{children}</NewsContext.Provider>;
}

export function useNews(): NewsContent {
  const news = useContext(NewsContext);
  if (!news) throw new Error('useNews is only for News pages, inside <NewsProvider>');
  return news;
}
