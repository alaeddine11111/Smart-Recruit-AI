import { AfterViewInit, Component, Input, signal } from '@angular/core';

@Component({
  selector: 'sr-match-score',
  standalone: true,
  template: `
    <div class="sr-match-score" [class.sr-match-score--high]="score >= 75"
         [class.sr-match-score--medium]="score >= 50 && score < 75"
         [class.sr-match-score--low]="score < 50"
         [style.width.px]="size" [style.height.px]="size"
         role="img" [attr.aria-label]="'Score de correspondance : ' + score + ' %'">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle class="sr-match-score__track" cx="50" cy="50" r="44"></circle>
        <circle class="sr-match-score__value" cx="50" cy="50" r="44"
                [attr.stroke-dashoffset]="circumference * (1 - (animated() ? normalizedScore : 0) / 100)"></circle>
      </svg>
      <span>{{ normalizedScore }}%</span>
    </div>
  `,
  styles: [`
    .sr-match-score { position: relative; display: inline-grid; place-items: center; color: var(--color-primary); }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
    circle { fill: none; stroke-width: 9; stroke-dasharray: 276.46; }
    .sr-match-score__track { stroke: var(--color-border); }
    .sr-match-score__value { stroke: currentColor; stroke-linecap: round; transition: stroke-dashoffset 220ms ease; }
    .sr-match-score--medium { color: var(--color-accent); }
    .sr-match-score--low { color: var(--color-muted); }
    span { position: relative; font-weight: 700; font-size: .95rem; line-height: 1; }
    @media (prefers-reduced-motion: reduce) { .sr-match-score__value { transition: none; } }
  `],
})
export class SrMatchScoreComponent implements AfterViewInit {
  @Input() score = 0;
  @Input() size = 72;
  readonly animated = signal(false);
  readonly circumference = 276.46;

  get normalizedScore(): number {
    return Math.max(0, Math.min(100, Math.round(this.score)));
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => this.animated.set(true));
  }
}
