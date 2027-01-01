import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Dialog } from '@angular/cdk/dialog';
import { provideTranslateService } from '@ngx-translate/core';
import { Account } from './account';
import { API_BASE_URL } from '../../core/config/app-tokens';
import { ToastService } from '../../core/toast/toast.service';

describe('Account', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Account],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideTranslateService(),
        { provide: API_BASE_URL, useValue: 'https://api.example.com' },
        { provide: Dialog, useValue: {} },
      ],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('shows the wrong password message when the current password is rejected', () => {
    const fixture = TestBed.createComponent(Account);
    fixture.detectChanges();
    const errorSpy = jest.spyOn(TestBed.inject(ToastService), 'error');

    fixture.componentInstance.passwordForm.setValue({
      currentPassword: 'oldpassword1',
      newPassword: 'newpassword1',
      confirmPassword: 'newpassword1',
    });
    fixture.componentInstance.savePassword();

    httpMock
      .expectOne('https://api.example.com/account/password')
      .flush({ error: { message: 'Invalid' } }, { status: 401, statusText: 'Unauthorized' });

    expect(errorSpy).toHaveBeenCalledWith('errors.wrongPassword');
  });
});
