import { Component, Input } from '@angular/core';

@Component({
  selector: 'sr-stat-card',
  standalone: true,
  template: `
    <article class="sr-stat-card">
      <strong>{{ value }}</strong>
      <span>{{ label }}</span>
    </article>
  `,
  styles: [`
    .sr-stat-card { display: grid; gap: .25rem; padding: 1rem; border: 1px solid var(--color-border); border-radius: .75rem; background: var(--color-white); }
    strong { color: var(--color-primary); font-size: 1.6rem; line-height: 1.2; }
    span { color: var(--color-muted); }
  `],
})
export class SrStatCardComponent {
  @Input() value: string | number = 0;
  @Input() label = '';
}
