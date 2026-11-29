import { Component, Input } from '@angular/core';

export type SrBadgeVariant = 'pending' | 'accepted' | 'rejected' | 'redirected' | 'published' | 'closed' | 'draft';

@Component({
  selector: 'sr-badge',
  standalone: true,
  template: `<span class="sr-badge" [class]="'sr-badge sr-badge--' + variant"><ng-content></ng-content></span>`,
  styles: [`
    .sr-badge {
      display: inline-flex; align-items: center; padding: .2rem .65rem; border-radius: 999px;
      font-size: .875rem; line-height: 1.25rem; font-weight: 600;
    }
    .sr-badge--pending { background: var(--color-surface); color: var(--color-accent); }
    .sr-badge--accepted, .sr-badge--published { background: var(--color-surface); color: var(--color-primary); }
    .sr-badge--rejected { background: var(--color-surface); color: var(--color-danger); }
    .sr-badge--redirected, .sr-badge--closed { background: var(--color-surface); color: var(--color-muted); }
    .sr-badge--draft { background: var(--color-background); color: var(--color-secondary); }
  `],
})
export class SrBadgeComponent {
  @Input() variant: SrBadgeVariant = 'draft';
}
