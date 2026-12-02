import { createContext, useContext, type ReactNode } from 'react';
import type { HelpContent } from './types';

const HelpContext = createContext<HelpContent | null>(null);

/** The page's Help text (its language only), given on Help pages by main.tsx and entry-server.tsx. */
export function HelpProvider({ help, children }: { help: HelpContent; children: ReactNode }) {
  return <HelpContext.Provider value={help}>{children}</HelpContext.Provider>;
}

export function useHelp(): HelpContent {
  const help = useContext(HelpContext);
  if (!help) throw new Error('useHelp is only for Help pages, inside <HelpProvider>');
  return help;
}
