import { Component, EventEmitter, forwardRef, Input, Output } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SrSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

@Component({
  selector: 'sr-select',
  standalone: true,
  template: `
    <label class="sr-field">
      @if (label) { <span class="sr-field__label">{{ label }}</span> }
      <select
        [id]="controlId"
        [value]="value"
        [disabled]="disabled"
        [required]="required"
        [attr.aria-describedby]="error || hint ? messageId : null"
        [attr.aria-invalid]="!!error"
        (change)="handleChange($event)"
        (blur)="markTouched()">
        @if (placeholder) { <option value="" disabled>{{ placeholder }}</option> }
        @for (option of options; track option.value) {
          <option [value]="option.value" [disabled]="option.disabled">{{ option.label }}</option>
        }
      </select>
      @if (error) { <span class="sr-field__error" [id]="messageId">{{ error }}</span> }
      @else if (hint) { <span class="sr-field__hint" [id]="messageId">{{ hint }}</span> }
    </label>
  `,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SrSelectComponent),
    multi: true,
  }],
  styles: [`
    :host { display: block; }
    .sr-field { display: grid; gap: .35rem; color: var(--color-ink); }
    .sr-field__label { font-weight: 500; }
    select {
      width: 100%;
      min-width: 0;
      min-height: 48px;
      padding: .68rem 2.8rem .68rem 1rem;
      appearance: none;
      border: 1px solid var(--color-border);
      border-radius: 14px;
      background-color: var(--color-white);
      background-image:
        linear-gradient(45deg, transparent 50%, var(--color-primary) 50%),
        linear-gradient(135deg, var(--color-primary) 50%, transparent 50%);
      background-repeat: no-repeat;
      background-position: calc(100% - 17px) 50%, calc(100% - 12px) 50%;
      background-size: 5px 5px, 5px 5px;
      box-shadow: 0 4px 14px color-mix(in srgb, var(--color-primary) 7%, transparent);
      color: var(--color-ink);
      font: inherit;
      transition: border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
    }
    select:hover:not(:disabled) {
      border-color: var(--color-secondary);
      box-shadow: 0 6px 18px color-mix(in srgb, var(--color-primary) 11%, transparent);
    }
    select:focus-visible {
      border-color: var(--color-primary);
      outline: 3px solid color-mix(in srgb, var(--color-primary) 18%, transparent);
      outline-offset: 2px;
      box-shadow: 0 0 0 1px var(--color-primary);
    }
    select[aria-invalid="true"]:not(:focus) { border-color: var(--color-danger); }
    select:disabled { background-color: var(--color-surface); color: var(--color-muted); cursor: not-allowed; opacity: .8; }
    select option { background-color: var(--color-white); color: var(--color-ink); }
    .sr-field__hint { color: var(--color-muted); font-size: .875rem; line-height: 1.25rem; }
    .sr-field__error { color: var(--color-danger); font-size: .875rem; line-height: 1.25rem; }
    @media (prefers-reduced-motion: reduce) { select { transition: none; } }
  `],
})
export class SrSelectComponent implements ControlValueAccessor {
  private static nextId = 0;
  private readonly generatedId = `sr-select-${SrSelectComponent.nextId++}`;
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  @Input() id = '';
  @Input() label = '';
  @Input() hint = '';
  @Input() error = '';
  @Input() value = '';
  @Input() placeholder = '';
  @Input() options: SrSelectOption[] = [];
  @Input() disabled = false;
  @Input() required = false;
  @Output() valueChange = new EventEmitter<string>();

  get controlId(): string { return this.id || this.generatedId; }
  get messageId(): string { return `${this.controlId}-message`; }

  writeValue(value: string | null): void {
    this.value = value ?? '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  handleChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.value = value;
    this.valueChange.emit(value);
    this.onChange(value);
  }

  markTouched(): void {
    this.onTouched();
  }
}
