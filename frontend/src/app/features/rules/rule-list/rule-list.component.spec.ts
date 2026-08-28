import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RuleListComponent } from './rule-list.component';
import { RuleService } from '../../../core/services/rule.service';
import { Rule } from '../../../core/models/rule.model';
import { API_BASE_URL } from '../../../core/api-base-url';

describe('RuleListComponent', () => {
  let fixture: ComponentFixture<RuleListComponent>;
  let component: RuleListComponent;
  let ruleService: RuleService;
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
      imports: [RuleListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(RuleListComponent);
    component = fixture.componentInstance;
    ruleService = TestBed.inject(RuleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('builds a human-readable condition label', () => {
    expect(component.conditionLabel(rule)).toBe('inventory < 100');
  });

  it('emits edit with the selected rule', () => {
    let emitted: Rule | undefined;
    component.edit.subscribe((r) => (emitted = r));
    component.onEdit(rule);
    expect(emitted).toEqual(rule);
  });

  it('toggles a rule through the service', async () => {
    const promise = component.onToggle(rule);
    const patchReq = httpMock.expectOne(`${API_BASE_URL}/rules/1/toggle`);
    patchReq.flush({ ...rule, enabled: false });
    const getReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    getReq.flush([{ ...rule, enabled: false }]);
    await promise;

    expect(ruleService.rules()[0].enabled).toBe(false);
  });

  it('does not delete when the user cancels the confirm dialog', async () => {
    spyOn(window, 'confirm').and.returnValue(false);
    await component.onDelete(rule);
    httpMock.expectNone(`${API_BASE_URL}/rules/1`);
  });

  it('deletes the rule when the user confirms', async () => {
    spyOn(window, 'confirm').and.returnValue(true);
    const promise = component.onDelete(rule);
    const deleteReq = httpMock.expectOne(`${API_BASE_URL}/rules/1`);
    deleteReq.flush(null);
    const getReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    getReq.flush([]);
    await promise;

    expect(ruleService.rules()).toEqual([]);
  });
});
