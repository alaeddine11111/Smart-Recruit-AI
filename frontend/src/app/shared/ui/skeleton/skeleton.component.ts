import { Component, Input } from '@angular/core';

@Component({
  selector: 'sr-skeleton',
  standalone: true,
  template: `
    <div class="sr-skeleton" [class.sr-skeleton--circle]="circle" [style.width]="width"
         [style.height]="circle ? width : height" aria-hidden="true">
      @if (!circle) {
        @for (line of linesArray; track $index) {
          <span [style.width.%]="$last ? 68 : 100"></span>
        }
      }
    </div>
  `,
  styles: [`
    .sr-skeleton { display: grid; align-content: space-between; gap: .65rem; overflow: hidden; }
    span, .sr-skeleton--circle {
      background: linear-gradient(90deg, var(--color-surface), var(--color-border), var(--color-surface));
      background-size: 200% 100%; animation: sr-shimmer 1.2s ease-in-out infinite;
    }
    span { display: block; height: .85rem; border-radius: 999px; }
    .sr-skeleton--circle { border-radius: 50%; }
    @keyframes sr-shimmer { to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { span, .sr-skeleton--circle { animation: none; } }
  `],
})
export class SrSkeletonComponent {
  @Input() width = '100%';
  @Input() height = '4.5rem';
  @Input() lines = 3;
  @Input() circle = false;

  get linesArray(): number[] { return Array.from({ length: Math.max(1, this.lines) }, (_, index) => index); }
}
