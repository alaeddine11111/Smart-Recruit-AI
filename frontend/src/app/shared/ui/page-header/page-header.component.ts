import { Component, Input } from '@angular/core';

@Component({
  selector: 'sr-page-header',
  standalone: true,
  template: `
    <header class="sr-page-header">
      <div>
        <h1>{{ title }}@if (highlightedPart) { <span>{{ highlightedPart }}</span> }</h1>
        @if (subtitle) { <p>{{ subtitle }}</p> }
      </div>
      <div class="sr-page-header__actions"><ng-content select="[sr-page-actions]"></ng-content></div>
    </header>
  `,
  styles: [`
    .sr-page-header { display: flex; align-items: center; justify-content: space-between; gap: 1.25rem; }
    h1 { margin: 0; color: var(--color-ink); font-family: var(--font-display); font-size: 36px; line-height: 44px; }
    h1 span { margin-left: .25em; color: var(--color-primary); }
    p { margin: .4rem 0 0; color: var(--color-muted); font-family: var(--font-sans); font-size: 16px; }
    .sr-page-header__actions { display: flex; align-items: center; gap: .65rem; }
    @media (max-width: 600px) {
      .sr-page-header { align-items: flex-start; flex-direction: column; }
      .sr-page-header__actions { width: 100%; }
    }
  `],
})
export class SrPageHeaderComponent {
  @Input() title = '';
  @Input() highlightedPart = '';
  @Input() subtitle = '';
}
