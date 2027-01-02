import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Dialog } from '@angular/cdk/dialog';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { Notes } from './notes';
import { Note } from './note.model';
import { API_BASE_URL } from '../../core/config/app-tokens';
import { ToastService } from '../../core/toast/toast.service';

const note: Note = { id: '1', title: 'First', content: 'Body', createdAt: '2026-01-01T00:00:00Z' };

describe('Notes', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Notes],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService(),
        { provide: API_BASE_URL, useValue: 'https://api.example.com' },
        { provide: Dialog, useValue: { open: () => ({ closed: of(true) }) } },
      ],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('shows the retry alert instead of the empty text when the list fails to load', async () => {
    const fixture = TestBed.createComponent(Notes);
    fixture.detectChanges();
    httpMock
      .expectOne('https://api.example.com/notes')
      .flush({}, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('errors.loadFailed');
    expect(el.textContent).toContain('errors.retry');
    expect(el.textContent).not.toContain('notes.empty');
  });

  it('shows a generic error toast when a delete fails', () => {
    const fixture = TestBed.createComponent(Notes);
    fixture.detectChanges();
    httpMock.expectOne('https://api.example.com/notes').flush([note]);
    const errorSpy = jest.spyOn(TestBed.inject(ToastService), 'error');

    fixture.componentInstance.remove(note);
    httpMock
      .expectOne('https://api.example.com/notes/1')
      .flush({}, { status: 500, statusText: 'Server Error' });

    expect(errorSpy).toHaveBeenCalledWith('errors.generic');
  });

  it('sorts by title through the header buttons and marks the active column with aria-sort', async () => {
    const zeta: Note = {
      id: '1',
      title: 'Zeta',
      content: 'Body',
      createdAt: '2026-01-01T00:00:00Z',
    };
    const alpha: Note = {
      id: '2',
      title: 'Alpha',
      content: 'Body',
      createdAt: '2025-06-01T00:00:00Z',
    };
    const fixture = TestBed.createComponent(Notes);
    fixture.detectChanges();
    httpMock.expectOne('https://api.example.com/notes').flush([zeta, alpha]);
    await fixture.whenStable();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const titleTh = () => el.querySelectorAll('th')[0];
    const dateTh = () => el.querySelectorAll('th')[1];
    const titleButton = () => titleTh().querySelector('button') as HTMLButtonElement;
    const rowTitles = () =>
      Array.from(el.querySelectorAll('tbody tr')).map((tr) =>
        tr.querySelector('td')?.textContent?.trim(),
      );

    expect(dateTh().getAttribute('aria-sort')).toBe('descending');
    expect(dateTh().querySelector('span[aria-hidden="true"]')?.textContent?.trim()).toBe('↓');
    expect(titleTh().hasAttribute('aria-sort')).toBe(false);
    expect(rowTitles()).toEqual(['Zeta', 'Alpha']);

    titleButton().click();
    fixture.detectChanges();
    expect(titleTh().getAttribute('aria-sort')).toBe('ascending');
    expect(titleTh().querySelector('span[aria-hidden="true"]')?.textContent?.trim()).toBe('↑');
    expect(dateTh().hasAttribute('aria-sort')).toBe(false);
    expect(rowTitles()).toEqual(['Alpha', 'Zeta']);

    titleButton().click();
    fixture.detectChanges();
    expect(titleTh().getAttribute('aria-sort')).toBe('descending');
    expect(rowTitles()).toEqual(['Zeta', 'Alpha']);
  });

  it('sorts titles alphabetically, ignoring letter case and accents', async () => {
    const notes: Note[] = [
      { id: '1', title: 'Zebra', content: 'Body', createdAt: '2026-01-01T00:00:00Z' },
      { id: '2', title: 'abacaxi', content: 'Body', createdAt: '2026-01-02T00:00:00Z' },
      { id: '3', title: 'água', content: 'Body', createdAt: '2026-01-03T00:00:00Z' },
    ];
    const fixture = TestBed.createComponent(Notes);
    fixture.detectChanges();
    httpMock.expectOne('https://api.example.com/notes').flush(notes);
    await fixture.whenStable();
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const titleButton = () =>
      el.querySelectorAll('th')[0].querySelector('button') as HTMLButtonElement;
    const rowTitles = () =>
      Array.from(el.querySelectorAll('tbody tr')).map((tr) =>
        tr.querySelector('td')?.textContent?.trim(),
      );

    titleButton().click();
    fixture.detectChanges();
    expect(rowTitles()).toEqual(['abacaxi', 'água', 'Zebra']);

    titleButton().click();
    fixture.detectChanges();
    expect(rowTitles()).toEqual(['Zebra', 'água', 'abacaxi']);
  });
});
