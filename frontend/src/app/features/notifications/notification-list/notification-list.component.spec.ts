import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NotificationListComponent } from './notification-list.component';
import { API_BASE_URL } from '../../../core/api-base-url';

describe('NotificationListComponent', () => {
  let fixture: ComponentFixture<NotificationListComponent>;
  let component: NotificationListComponent;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NotificationListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(NotificationListComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('does not clear when the user cancels the confirm dialog', async () => {
    spyOn(window, 'confirm').and.returnValue(false);
    await component.onClearAll();
    httpMock.expectNone(`${API_BASE_URL}/notifications`);
  });

  it('clears notifications when the user confirms', async () => {
    spyOn(window, 'confirm').and.returnValue(true);
    const promise = component.onClearAll();
    const deleteReq = httpMock.expectOne(`${API_BASE_URL}/notifications`);
    deleteReq.flush(null);
    const getReq = httpMock.expectOne(`${API_BASE_URL}/notifications`);
    getReq.flush([]);
    await promise;

    expect(component.notificationService.notifications()).toEqual([]);
  });
});
