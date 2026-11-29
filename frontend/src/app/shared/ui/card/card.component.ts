import { Component, Input } from '@angular/core';

export type SrCardVariant = 'glass' | 'solid';

@Component({
  selector: 'sr-card',
  standalone: true,
  template: `
    <section class="sr-card" [class.sr-card--solid]="variant === 'solid'"
             [class.sr-card--clickable]="clickable">
      <ng-content></ng-content>
    </section>
  `,
  styles: [`
    :host { display: block; }
    .sr-card {
      height: 100%;
      padding: 24px;
      border: 1px solid var(--sr-card-border, rgba(255, 255, 255, .7));
      border-radius: var(--sr-card-radius, 20px);
      background: var(--sr-card-background, rgba(255, 255, 255, .55));
      backdrop-filter: var(--sr-card-backdrop-filter, blur(16px));
      box-shadow: var(--sr-card-shadow, 0 8px 32px rgba(22, 88, 35, .08));
      color: var(--sr-card-color, var(--color-ink));
      transition: transform 200ms ease, box-shadow 200ms ease;
    }
    .sr-card--solid {
      border-color: var(--sr-card-solid-border, var(--sr-card-border, var(--color-border)));
      border-radius: var(--sr-card-solid-radius, 16px);
      background: var(--sr-card-solid-background, var(--color-white));
      backdrop-filter: var(--sr-card-solid-backdrop-filter, none);
      box-shadow: var(--sr-card-solid-shadow, none);
    }
    .sr-card--clickable:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 36px rgba(22, 88, 35, .12);
    }
    @supports not (backdrop-filter: blur(16px)) {
      .sr-card:not(.sr-card--solid) { background: var(--sr-card-fallback-background, rgba(255, 255, 255, .9)); }
    }
    @media (prefers-reduced-motion: reduce) {
      .sr-card { transition: none; }
    }
  `],
})
export class SrCardComponent {
  @Input() variant: SrCardVariant = 'glass';
  @Input() clickable = false;
}
