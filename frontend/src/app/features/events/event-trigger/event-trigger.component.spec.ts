import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EventTriggerComponent } from './event-trigger.component';
import { API_BASE_URL } from '../../../core/api-base-url';

describe('EventTriggerComponent', () => {
  let fixture: ComponentFixture<EventTriggerComponent>;
  let component: EventTriggerComponent;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EventTriggerComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(EventTriggerComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('defaults to field "inventory"', () => {
    expect(component.form.value.field).toBe('inventory');
  });

  it('does not submit an invalid form', async () => {
    component.form.controls.field.setValue('');
    await component.onSubmit();
    httpMock.expectNone(`${API_BASE_URL}/events/trigger`);
  });

  it('triggers an event and stores the result', async () => {
    component.form.setValue({ field: 'inventory', value: 75 });
    const promise = component.onSubmit();

    const triggerReq = httpMock.expectOne(`${API_BASE_URL}/events/trigger`);
    triggerReq.flush({
      event: { field: 'inventory', value: 75 },
      matchedRules: 1,
      notifications: [],
    });
    const notificationsReq = httpMock.expectOne(`${API_BASE_URL}/notifications`);
    notificationsReq.flush([]);

    await promise;

    expect(component.eventService.lastResult()?.matchedRules).toBe(1);
  });
});
