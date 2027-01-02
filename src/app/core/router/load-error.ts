const RETRY_MARK = 'page-load-retry';
const LOAD_FAILURE =
  /dynamically imported module|Importing a module script failed|error loading dynamically/i;

export interface LoadErrorEnv {
  storage: Storage;
  online: boolean;
  assign: (url: string) => void;
  notify: () => void;
}

export function handleLoadError(failure: { url: string; error: unknown }, env: LoadErrorEnv): void {
  if (!(failure.error instanceof Error) || !LOAD_FAILURE.test(failure.error.message)) return;
  if (env.online && !env.storage.getItem(RETRY_MARK)) {
    env.storage.setItem(RETRY_MARK, '1');
    env.assign(failure.url);
    return;
  }
  env.notify();
}

export function clearLoadErrorMark(storage: Storage): void {
  storage.removeItem(RETRY_MARK);
}
