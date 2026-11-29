import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface SrTab {
  label: string;
  link: string | readonly unknown[];
}

@Component({
  selector: 'sr-tabs',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="sr-tabs" role="tablist" [attr.aria-label]="ariaLabel">
      @for (tab of tabs; track tab.label) {
        <a role="tab" [routerLink]="tab.link" routerLinkActive="sr-tabs__tab--active"
           [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page">
          {{ tab.label }}
        </a>
      }
    </nav>
  `,
  styles: [`
    .sr-tabs { display: flex; gap: .25rem; border-bottom: 1px solid var(--color-border); }
    a {
      display: inline-flex; align-items: center; padding: .65rem .9rem; border-bottom: 2px solid transparent;
      color: var(--color-muted); font-weight: 500; text-decoration: none; transition: color 180ms ease, border-color 180ms ease;
    }
    a:hover, a.sr-tabs__tab--active { color: var(--color-primary); }
    a.sr-tabs__tab--active { border-bottom-color: var(--color-primary); }
    @media (prefers-reduced-motion: reduce) { a { transition: none; } }
  `],
})
export class SrTabsComponent {
  @Input() tabs: SrTab[] = [];
  @Input() ariaLabel = 'Page sections';
}
