import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SrButtonComponent } from '../button/button.component';

@Component({
  selector: 'sr-empty-state',
  standalone: true,
  imports: [SrButtonComponent],
  template: `
    <section class="sr-empty-state">
      @if (icon) {
        <svg class="sr-empty-state__icon" viewBox="0 0 48 48" role="img" [attr.aria-label]="icon" fill="none">
          <path d="M8 16h32v21H8zM8 21l8 6h16l8-6M18 16l2-5h8l2 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
        </svg>
      }
      <p>{{ message }}</p>
      @if (actionLabel) {
        <sr-button variant="primary" (clicked)="action.emit()">{{ actionLabel }}</sr-button>
      }
    </section>
  `,
  styles: [`
    .sr-empty-state { display: grid; justify-items: center; gap: .75rem; padding: 2rem 1rem; color: var(--color-muted); text-align: center; }
    p { margin: 0; }
    .sr-empty-state__icon { width: 44px; height: 44px; color: var(--color-secondary); }
  `],
})
export class SrEmptyStateComponent {
  @Input() icon = '';
  @Input() message = '';
  @Input() actionLabel = '';
  @Output() action = new EventEmitter<void>();
}
