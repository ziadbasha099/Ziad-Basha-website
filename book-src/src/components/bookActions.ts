/** Lets page content open dialogs that live outside the flipping book. */
import { createContext, useContext } from 'react';
import type { Project } from '../data/types';

export interface BookActions {
  openProject: (project: Project) => void;
  openContact: () => void;
}

export const BookActionsContext = createContext<BookActions | null>(null);

export function useBookActions(): BookActions {
  const actions = useContext(BookActionsContext);
  if (!actions) throw new Error('useBookActions must be used inside BookActionsContext');
  return actions;
}
