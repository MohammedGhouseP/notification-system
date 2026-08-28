import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AppComponent } from './app.component';
import { API_BASE_URL } from './core/api-base-url';
import { Rule } from './core/models/rule.model';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let component: AppComponent;
  let httpMock: HttpTestingController;

  const rule: Rule = {
    id: '1',
    name: 'Low Inventory Alert',
    field: 'inventory',
    operator: '<',
    threshold: 100,
    recipient: 'operations@company.com',
    message: 'Inventory is running low.',
    enabled: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('loads rules and notifications on init', () => {
    fixture.detectChanges(); // triggers ngOnInit
    const rulesReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    rulesReq.flush([rule]);
    const notificationsReq = httpMock.expectOne(`${API_BASE_URL}/notifications`);
    notificationsReq.flush([]);
  });

  it('sets editingRule when onEditRule is called, and clears it on form done', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${API_BASE_URL}/rules`).flush([]);
    httpMock.expectOne(`${API_BASE_URL}/notifications`).flush([]);

    component.onEditRule(rule);
    expect(component.editingRule()).toEqual(rule);

    component.onFormDone();
    expect(component.editingRule()).toBeNull();
  });
});
