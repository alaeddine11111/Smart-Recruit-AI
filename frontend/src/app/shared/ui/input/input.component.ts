import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sr-input',
  standalone: true,
  template: `
    <label class="sr-field">
      @if (label) { <span class="sr-field__label">{{ label }}</span> }
      <input
        [id]="controlId"
        [type]="type"
        [value]="value"
        [placeholder]="placeholder"
        [disabled]="disabled"
        [required]="required"
        [attr.aria-describedby]="error || hint ? messageId : null"
        [attr.aria-invalid]="!!error"
        (input)="valueChange.emit($any($event.target).value)">
      @if (error) { <span class="sr-field__error" [id]="messageId">{{ error }}</span> }
      @else if (hint) { <span class="sr-field__hint" [id]="messageId">{{ hint }}</span> }
    </label>
  `,
  styles: [`
    :host { display: block; }
    .sr-field { display: grid; gap: .35rem; color: var(--color-ink); }
    .sr-field__label { font-weight: 500; }
    input {
      width: 100%; min-height: 2.6rem; padding: .55rem .75rem; border: 1px solid var(--color-border);
      border-radius: .5rem; background: var(--color-white); color: var(--color-ink); font: inherit;
      transition: border-color 180ms ease, box-shadow 180ms ease;
    }
    input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }
    input[aria-invalid="true"]:not(:focus) { border-color: var(--color-danger); }
    input:disabled { background: var(--color-surface); color: var(--color-muted); cursor: not-allowed; }
    .sr-field__hint { color: var(--color-muted); font-size: .875rem; line-height: 1.25rem; }
    .sr-field__error { color: var(--color-danger); font-size: .875rem; line-height: 1.25rem; }
    @media (prefers-reduced-motion: reduce) { input { transition: none; } }
  `],
})
export class SrInputComponent {
  private static nextId = 0;
  private readonly generatedId = `sr-input-${SrInputComponent.nextId++}`;

  @Input() id = '';
  @Input() label = '';
  @Input() hint = '';
  @Input() error = '';
  @Input() type: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number' = 'text';
  @Input() value = '';
  @Input() placeholder = '';
  @Input() disabled = false;
  @Input() required = false;
  @Output() valueChange = new EventEmitter<string>();

  get controlId(): string { return this.id || this.generatedId; }
  get messageId(): string { return `${this.controlId}-message`; }
}
