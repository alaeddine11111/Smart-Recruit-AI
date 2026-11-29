import { Component, EventEmitter, Input, Output } from '@angular/core';

export type SrButtonVariant = 'primary' | 'outline' | 'danger';
export type SrButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'sr-button',
  standalone: true,
  template: `
    <button
      [type]="type"
      [class]="'sr-btn sr-btn--component sr-btn--' + variant + ' sr-btn--' + size"
      [disabled]="disabled || loading"
      [attr.aria-busy]="loading"
      (click)="clicked.emit($event)">
      <span class="sr-btn__spinner" [class.sr-btn__spinner--active]="loading" aria-hidden="true"></span>
      <ng-content></ng-content>
    </button>
  `,
  styles: [':host { display: inline-block; }'],
})
export class SrButtonComponent {
  @Input() variant: SrButtonVariant = 'outline';
  @Input() size: SrButtonSize = 'md';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() disabled = false;
  @Input() loading = false;
  @Output() clicked = new EventEmitter<MouseEvent>();

}
