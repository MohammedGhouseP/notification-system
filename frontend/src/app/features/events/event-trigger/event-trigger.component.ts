import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventService } from '../../../core/services/event.service';

@Component({
  selector: 'app-event-trigger',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './event-trigger.component.html',
  styleUrl: './event-trigger.component.scss',
})
export class EventTriggerComponent {
  readonly eventService = inject(EventService);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    field: ['inventory', [Validators.required]],
    value: [0, [Validators.required]],
  });

  get f() {
    return this.form.controls;
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    await this.eventService.triggerEvent(this.form.getRawValue());
  }
}
