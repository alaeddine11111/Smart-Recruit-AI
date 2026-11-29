import { Component, EventEmitter, Input, Output } from '@angular/core';

export type SrChipVariant = 'neutral' | 'match' | 'missing';

@Component({
  selector: 'sr-chip',
  standalone: true,
  template: `
    <span class="sr-chip" [class]="'sr-chip sr-chip--' + variant">
      <ng-content>{{ label }}</ng-content>
      @if (removable) {
        <button type="button" class="sr-chip__remove" [attr.aria-label]="'Supprimer ' + label" (click)="removed.emit()">
          <span aria-hidden="true">×</span>
        </button>
      }
    </span>
  `,
  styles: [`
    .sr-chip {
      display: inline-flex; align-items: center; gap: .35rem; min-height: 1.8rem;
      padding: .2rem .65rem; border: 1px solid var(--color-border); border-radius: 999px;
      background: var(--color-white); color: var(--color-ink); font-size: .875rem;
    }
    .sr-chip--match { border-color: var(--color-secondary); background: var(--color-surface); color: var(--color-primary); }
    .sr-chip--missing { border-color: var(--color-danger); background: var(--color-surface); color: var(--color-danger); }
    .sr-chip__remove {
      display: grid; place-items: center; width: 1.15rem; height: 1.15rem; padding: 0;
      border: 0; border-radius: 50%; background: transparent; color: inherit; font: inherit;
      font-size: 1rem; cursor: pointer;
    }
    .sr-chip__remove:hover { background: color-mix(in srgb, currentColor 12%, transparent); }
  `],
})
export class SrChipComponent {
  @Input() label = '';
  @Input() variant: SrChipVariant = 'neutral';
  @Input() removable = false;
  @Output() removed = new EventEmitter<void>();
}
