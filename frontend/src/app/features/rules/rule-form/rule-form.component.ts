import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { OPERATOR_OPTIONS, Rule } from '../../../core/models/rule.model';
import { RuleService } from '../../../core/services/rule.service';

@Component({
  selector: 'app-rule-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './rule-form.component.html',
  styleUrl: './rule-form.component.scss',
})
export class RuleFormComponent implements OnChanges {
  // When set, the form is in "edit" mode and pre-fills these values.
  // When null, the form is in "create" mode.
  @Input() ruleToEdit: Rule | null = null;
  @Output() cancelled = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);
  private readonly ruleService = inject(RuleService);

  readonly operatorOptions = OPERATOR_OPTIONS;
  submitting = false;
  submitError: string | null = null;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    field: ['', [Validators.required]],
    operator: ['<' as Rule['operator'], [Validators.required]],
    threshold: [0, [Validators.required]],
    recipient: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(3)]],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if ('ruleToEdit' in changes) {
      this.submitError = null;
      if (this.ruleToEdit) {
        this.form.setValue({
          name: this.ruleToEdit.name,
          field: this.ruleToEdit.field,
          operator: this.ruleToEdit.operator,
          threshold: this.ruleToEdit.threshold,
          recipient: this.ruleToEdit.recipient,
          message: this.ruleToEdit.message,
        });
      } else {
        this.form.reset({
          name: '',
          field: '',
          operator: '<',
          threshold: 0,
          recipient: '',
          message: '',
        });
      }
    }
  }

  get f() {
    return this.form.controls;
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.submitError = null;
    const value = this.form.getRawValue();

    try {
      if (this.ruleToEdit) {
        await this.ruleService.updateRule(this.ruleToEdit.id, value);
      } else {
        await this.ruleService.createRule(value);
      }
      this.form.reset({
        name: '',
        field: '',
        operator: '<',
        threshold: 0,
        recipient: '',
        message: '',
      });
      this.cancelled.emit(); // exits edit mode after a successful save
    } catch {
      this.submitError = 'Could not save the rule. Please try again.';
    } finally {
      this.submitting = false;
    }
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
