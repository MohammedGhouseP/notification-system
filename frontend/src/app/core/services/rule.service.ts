import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from '../api-base-url';
import { Rule, RuleFormValue } from '../models/rule.model';

@Injectable({ providedIn: 'root' })
export class RuleService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_BASE_URL}/rules`;

  // Current list of rules, kept up to date after every create/update/delete.
  readonly rules = signal<Rule[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async loadRules(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const rules = await firstValueFrom(this.http.get<Rule[]>(this.baseUrl));
      this.rules.set(rules);
    } catch {
      this.error.set('Could not load rules. Is the backend running on port 3000?');
    } finally {
      this.loading.set(false);
    }
  }

  async createRule(value: RuleFormValue): Promise<void> {
    await firstValueFrom(this.http.post<Rule>(this.baseUrl, value));
    await this.loadRules();
  }

  async updateRule(id: string, value: RuleFormValue): Promise<void> {
    await firstValueFrom(this.http.put<Rule>(`${this.baseUrl}/${id}`, value));
    await this.loadRules();
  }

  async deleteRule(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.baseUrl}/${id}`));
    await this.loadRules();
  }

  async toggleRule(id: string): Promise<void> {
    await firstValueFrom(this.http.patch<Rule>(`${this.baseUrl}/${id}/toggle`, {}));
    await this.loadRules();
  }
}
