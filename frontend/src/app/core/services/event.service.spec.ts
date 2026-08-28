import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { EventService } from './event.service';
import { NotificationService } from './notification.service';
import { EventResult } from '../models/notification.model';
import { API_BASE_URL } from '../api-base-url';

describe('EventService', () => {
  let service: EventService;
  let notificationService: NotificationService;
  let httpMock: HttpTestingController;

  const sampleResult: EventResult = {
    event: { field: 'inventory', value: 75 },
    matchedRules: 1,
    notifications: [
      {
        id: 'n1',
        ruleId: 'r1',
        ruleName: 'Low Inventory Alert',
        recipient: 'operations@company.com',
        message: 'Inventory is running low.',
        eventField: 'inventory',
        eventValue: 75,
        triggeredAt: '2024-01-01T00:00:00.000Z',
      },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EventService);
    notificationService = TestBed.inject(NotificationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('triggers an event, stores the result, and refreshes notifications', async () => {
    const promise = service.triggerEvent({ field: 'inventory', value: 75 });

    const triggerReq = httpMock.expectOne(`${API_BASE_URL}/events/trigger`);
    expect(triggerReq.request.method).toBe('POST');
    triggerReq.flush(sampleResult);

    const notificationsReq = httpMock.expectOne(`${API_BASE_URL}/notifications`);
    notificationsReq.flush(sampleResult.notifications);

    await promise;

    expect(service.lastResult()).toEqual(sampleResult);
    expect(notificationService.notifications()).toEqual(sampleResult.notifications);
    expect(service.submitting()).toBe(false);
  });

  it('sets an error message when the trigger request fails', async () => {
    const promise = service.triggerEvent({ field: 'inventory', value: 75 });
    const triggerReq = httpMock.expectOne(`${API_BASE_URL}/events/trigger`);
    triggerReq.flush({ errors: ['boom'] }, { status: 500, statusText: 'Server Error' });
    await promise;

    expect(service.error()).toContain('Could not trigger the event');
  });
});
