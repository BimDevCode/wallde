/**
 * The project's own layout file. The development server serves it and lets the page write it back;
 * a build carries a copy. This module decides, on opening, whether the file or the browser's memory
 * is the arrangement to show.
 */
import { LAYOUT_FILE, fingerprint, parseLayout, type Layout } from './layout.ts';
import { currentLayoutText, pristineLayoutText, savedInBrowser, settledLayoutText, useStore } from './store';

/** Only the development server can write into the project folder. */
export const CAN_SAVE_TO_PROJECT = import.meta.env.DEV;

/** Fingerprint of the file as it was when this browser last matched it. */
const SYNC_KEY = 'botanika-5m2:project-layout';
const address = () => `${import.meta.env.BASE_URL}${LAYOUT_FILE}`;

function remember(text: string): void {
  try {
    localStorage.setItem(SYNC_KEY, fingerprint(text));
  } catch {
    // Private windows may refuse; the only cost is that a changed file is not picked up by itself.
  }
}

function remembered(): string | null {
  try {
    return localStorage.getItem(SYNC_KEY);
  } catch {
    return null;
  }
}

async function read(signal?: AbortSignal): Promise<Layout | null> {
  const response = await fetch(address(), { cache: 'no-store', signal });
  if (!response.ok) return null;
  const text = (await response.text()).trim();
  return text && text !== 'null' ? parseLayout(text) : null;
}

/**
 * Run once before the first frame. The file wins when the browser has nothing of its own to lose:
 * on a first visit, when nothing was changed from the starting layout, or when the browser still
 * shows the file exactly as it last read it (so the file is what changed, say after a `git pull`).
 * Otherwise the browser's arrangement stays, and the Export tab says that it differs.
 */
export async function openProjectLayout(): Promise<void> {
  const patience = new AbortController();
  const timer = setTimeout(() => patience.abort(), 1500);
  try {
    const layout = await read(patience.signal);
    if (!layout) return;
    const file = settledLayoutText(layout);
    const mine = currentLayoutText();
    const nothingToLose = !savedInBrowser || mine === pristineLayoutText() || remembered() === fingerprint(mine);
    if (mine !== file && nothingToLose) useStore.getState().applyLayout(layout);
    if (mine === file || nothingToLose) remember(file);
    useStore.setState({ projectLayout: file });
  } catch {
    // No file, an unreadable one, or no server to ask: the flat opens as the browser remembers it.
  } finally {
    clearTimeout(timer);
  }
}

/** Writes what is on screen to layout.json in the project folder. */
export async function saveToProject(): Promise<void> {
  const text = currentLayoutText();
  let response: Response;
  try {
    response = await fetch(address(), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: text });
  } catch {
    throw new Error('The development server did not answer. Is npm run dev still running?');
  }
  if (!response.ok) {
    throw new Error(
      response.status === 403
        ? 'The development server only accepts a save from this computer, at a localhost address.'
        : `The project file could not be written (error ${response.status}).`,
    );
  }
  remember(text);
  useStore.setState({ projectLayout: text });
}

/** Drops what is on screen in favour of the project's file. */
export async function revertToProject(): Promise<void> {
  const layout = await read();
  if (!layout) throw new Error(`The project has no ${LAYOUT_FILE} to go back to.`);
  useStore.getState().applyLayout(layout);
  const text = settledLayoutText(layout);
  remember(text);
  useStore.setState({ projectLayout: text });
}

/** Shows a layout picked from disk. It is not in the project until it is saved there. */
export function loadLayout(text: string): void {
  useStore.getState().applyLayout(parseLayout(text));
}
