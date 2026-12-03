import {
  allEntries,
  Entry,
  getFavorites,
  getUnviewed,
  readEntries,
} from '../data';
import { normalizePath } from '../utils';
import {
  entriesUpdated,
  updateEntriesCount,
  updateUnviewedCount,
} from './actions';
import type { AppDispatch } from './index';

/**
 * Loads the entries of a tab and puts them into the store.
 *
 * Shared by the tab switch and the refresh button: after a synchronisation the
 * list is read from the database again instead of reusing the
 * `/feeds/update` payload, so it stays sorted and a refresh cannot replace the
 * data of a tab with the "unviewed" subset.
 */
export function loadEntries(
  pathname: string,
  dispatch: AppDispatch
): Promise<void> {
  const path = normalizePath(pathname);

  if (path === '/') {
    return getUnviewed().then((response: Entry[]) => {
      dispatch(entriesUpdated(response));
      dispatch(updateUnviewedCount());
    });
  }

  if (path === '/all') {
    return allEntries().then((response: Entry[]) => {
      dispatch(entriesUpdated(response));
      dispatch(updateEntriesCount());
    });
  }

  if (path === '/read') {
    return readEntries().then((response: Entry[]) => {
      dispatch(entriesUpdated(response));
      dispatch(updateEntriesCount());
    });
  }

  if (path === '/favorites') {
    return getFavorites().then((response: Entry[]) => {
      dispatch(entriesUpdated(response));
      dispatch(updateEntriesCount());
    });
  }

  // Unknown route: drop the entries of the previous tab instead of rendering
  // them as if they belonged to the current one.
  dispatch(entriesUpdated([]));

  return Promise.resolve();
}
