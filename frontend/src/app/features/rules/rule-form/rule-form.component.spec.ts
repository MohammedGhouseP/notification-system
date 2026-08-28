import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RuleFormComponent } from './rule-form.component';
import { Rule } from '../../../core/models/rule.model';
import { API_BASE_URL } from '../../../core/api-base-url';

describe('RuleFormComponent', () => {
  let fixture: ComponentFixture<RuleFormComponent>;
  let component: RuleFormComponent;
  let httpMock: HttpTestingController;

  const existingRule: Rule = {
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
      imports: [RuleFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(RuleFormComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('starts with an invalid, empty form in create mode', () => {
    expect(component.form.invalid).toBe(true);
    expect(component.ruleToEdit).toBeNull();
  });

  it('marks all fields as touched and does not submit when invalid', async () => {
    await component.onSubmit();
    expect(component.f.name.touched).toBe(true);
    httpMock.expectNone(`${API_BASE_URL}/rules`);
  });

  it('pre-fills the form when ruleToEdit is set', () => {
    component.ruleToEdit = existingRule;
    component.ngOnChanges({
      ruleToEdit: {
        currentValue: existingRule,
        previousValue: null,
        firstChange: true,
        isFirstChange: () => true,
      },
    });

    expect(component.form.value.name).toBe('Low Inventory Alert');
    expect(component.form.value.threshold).toBe(100);
  });

  it('submits a valid form and emits cancelled (exits edit mode) on success', async () => {
    let cancelledEmitted = false;
    component.cancelled.subscribe(() => (cancelledEmitted = true));

    component.form.setValue({
      name: 'Low Inventory Alert',
      field: 'inventory',
      operator: '<',
      threshold: 100,
      recipient: 'operations@company.com',
      message: 'Inventory is running low.',
    });

    const submitPromise = component.onSubmit();
    const postReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    postReq.flush(existingRule);
    const getReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    getReq.flush([existingRule]);

    await submitPromise;

    expect(cancelledEmitted).toBe(true);
    expect(component.submitting).toBe(false);
  });
});
