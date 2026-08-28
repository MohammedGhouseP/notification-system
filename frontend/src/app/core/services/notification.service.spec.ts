import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { NotificationService } from './notification.service';
import { Notification } from '../models/notification.model';
import { API_BASE_URL } from '../api-base-url';

describe('NotificationService', () => {
  let service: NotificationService;
  let httpMock: HttpTestingController;

  const sampleNotification: Notification = {
    id: 'n1',
    ruleId: 'r1',
    ruleName: 'Low Inventory Alert',
    recipient: 'operations@company.com',
    message: 'Inventory is running low.',
    eventField: 'inventory',
    eventValue: 75,
    triggeredAt: '2024-01-01T00:00:00.000Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(NotificationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads notifications into the notifications signal', async () => {
    const promise = service.loadNotifications();
    const req = httpMock.expectOne(`${API_BASE_URL}/notifications`);
    expect(req.request.method).toBe('GET');
    req.flush([sampleNotification]);
    await promise;

    expect(service.notifications()).toEqual([sampleNotification]);
  });

  it('clears notifications then reloads the (now empty) list', async () => {
    const promise = service.clearAll();
    const deleteReq = httpMock.expectOne(`${API_BASE_URL}/notifications`);
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null);

    const getReq = httpMock.expectOne(`${API_BASE_URL}/notifications`);
    getReq.flush([]);
    await promise;

    expect(service.notifications()).toEqual([]);
  });
});
