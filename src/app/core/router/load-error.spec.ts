import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { Router, provideRouter, withNavigationErrorHandler } from '@angular/router';
import { clearLoadErrorMark, handleLoadError, LoadErrorEnv } from './load-error';

const CHUNK_ERROR = new TypeError('Failed to fetch dynamically imported module: x');
const URL = '/en/notes';

describe('handleLoadError', () => {
  let env: LoadErrorEnv & { assign: jest.Mock; notify: jest.Mock };

  beforeEach(() => {
    window.sessionStorage.clear();
    env = {
      storage: window.sessionStorage,
      online: true,
      assign: jest.fn(),
      notify: jest.fn(),
    };
  });

  it('opens the address on the first failure without notifying', () => {
    handleLoadError({ url: URL, error: CHUNK_ERROR }, env);
    expect(env.assign).toHaveBeenCalledWith(URL);
    expect(env.notify).not.toHaveBeenCalled();
  });

  it('notifies and does not open again on a second failure', () => {
    handleLoadError({ url: URL, error: CHUNK_ERROR }, env);
    handleLoadError({ url: URL, error: CHUNK_ERROR }, env);
    expect(env.assign).toHaveBeenCalledTimes(1);
    expect(env.notify).toHaveBeenCalledTimes(1);
  });

  it('notifies and does not open when offline', () => {
    handleLoadError({ url: URL, error: CHUNK_ERROR }, { ...env, online: false });
    expect(env.assign).not.toHaveBeenCalled();
    expect(env.notify).toHaveBeenCalledTimes(1);
  });

  it('opens again after a good navigation cleared the mark', () => {
    handleLoadError({ url: URL, error: CHUNK_ERROR }, env);
    clearLoadErrorMark(env.storage);
    handleLoadError({ url: URL, error: CHUNK_ERROR }, env);
    expect(env.assign).toHaveBeenCalledTimes(2);
    expect(env.notify).not.toHaveBeenCalled();
  });

  it('ignores errors that are not a failed dynamic import', () => {
    handleLoadError({ url: URL, error: new Error('boom') }, env);
    expect(env.assign).not.toHaveBeenCalled();
    expect(env.notify).not.toHaveBeenCalled();
  });
});

describe('handleLoadError with the real router', () => {
  it('receives a failed lazy route and opens its address', async () => {
    const env = {
      storage: window.sessionStorage,
      online: true,
      assign: jest.fn(),
      notify: jest.fn(),
    };
    window.sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter(
          [
            {
              path: 'x',
              loadComponent: () => Promise.reject(CHUNK_ERROR),
            },
          ],
          withNavigationErrorHandler((error) => handleLoadError(error, env)),
        ),
      ],
    });
    await TestBed.inject(Router)
      .navigateByUrl('/x')
      .catch(() => undefined);
    expect(env.assign).toHaveBeenCalledWith('/x');
    expect(env.notify).not.toHaveBeenCalled();
  });
});
