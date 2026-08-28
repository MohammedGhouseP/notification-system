import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { RuleService } from './rule.service';
import { Rule, RuleFormValue } from '../models/rule.model';
import { API_BASE_URL } from '../api-base-url';

describe('RuleService', () => {
  let service: RuleService;
  let httpMock: HttpTestingController;

  const sampleRule: Rule = {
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
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(RuleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('loads rules into the rules signal', async () => {
    const promise = service.loadRules();
    const req = httpMock.expectOne(`${API_BASE_URL}/rules`);
    expect(req.request.method).toBe('GET');
    req.flush([sampleRule]);
    await promise;

    expect(service.rules()).toEqual([sampleRule]);
    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
  });

  it('sets an error message when loading rules fails', async () => {
    const promise = service.loadRules();
    const req = httpMock.expectOne(`${API_BASE_URL}/rules`);
    req.flush({ errors: ['boom'] }, { status: 500, statusText: 'Server Error' });
    await promise;

    expect(service.error()).toContain('Could not load rules');
  });

  it('creates a rule then reloads the list', async () => {
    const dto: RuleFormValue = {
      name: 'Low Inventory Alert',
      field: 'inventory',
      operator: '<',
      threshold: 100,
      recipient: 'operations@company.com',
      message: 'Inventory is running low.',
    };

    const promise = service.createRule(dto);
    const postReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    expect(postReq.request.method).toBe('POST');
    postReq.flush(sampleRule);

    const getReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    getReq.flush([sampleRule]);
    await promise;

    expect(service.rules()).toEqual([sampleRule]);
  });

  it('toggles a rule then reloads the list', async () => {
    const promise = service.toggleRule('1');
    const patchReq = httpMock.expectOne(`${API_BASE_URL}/rules/1/toggle`);
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({ ...sampleRule, enabled: false });

    const getReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    getReq.flush([{ ...sampleRule, enabled: false }]);
    await promise;

    expect(service.rules()[0].enabled).toBe(false);
  });

  it('deletes a rule then reloads the list', async () => {
    const promise = service.deleteRule('1');
    const deleteReq = httpMock.expectOne(`${API_BASE_URL}/rules/1`);
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null);

    const getReq = httpMock.expectOne(`${API_BASE_URL}/rules`);
    getReq.flush([]);
    await promise;

    expect(service.rules()).toEqual([]);
  });
});
