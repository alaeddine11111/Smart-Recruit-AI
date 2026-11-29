import { Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'sr-toast',
  standalone: true,
  template: `
    <div class="sr-toast-stack" aria-live="polite" aria-relevant="additions removals">
      @for (toast of toastService.toasts(); track toast.id) {
        <article class="sr-toast" [class]="'sr-toast sr-toast--' + toast.variant"
                 [attr.role]="toast.variant === 'error' ? 'alert' : 'status'">
          <span>{{ toast.message }}</span>
          <button type="button" aria-label="Dismiss notification" (click)="toastService.dismiss(toast.id)">×</button>
        </article>
      }
    </div>
  `,
  styles: [`
    .sr-toast-stack { position: fixed; top: 1rem; right: 1rem; z-index: 1100; display: grid; gap: .65rem; width: min(24rem, calc(100vw - 2rem)); }
    .sr-toast {
      display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .85rem 1rem;
      border: 1px solid var(--color-border); border-left: 4px solid var(--color-secondary);
      border-radius: .65rem; background: var(--color-white); color: var(--color-ink);
      box-shadow: 0 .4rem 1rem color-mix(in srgb, var(--color-ink) 12%, transparent);
      animation: sr-toast-in 180ms ease-out both;
    }
    .sr-toast--success { border-left-color: var(--color-primary); }
    .sr-toast--error { border-left-color: var(--color-danger); }
    .sr-toast--info { border-left-color: var(--color-secondary); }
    button { flex: 0 0 auto; border: 0; background: transparent; color: var(--color-muted); font: inherit; font-size: 1.2rem; cursor: pointer; }
    @keyframes sr-toast-in { from { opacity: 0; transform: translateY(-.35rem); } to { opacity: 1; transform: translateY(0); } }
    @media (prefers-reduced-motion: reduce) { .sr-toast { animation: none; } }
  `],
})
export class SrToastComponent {
  readonly toastService = inject(ToastService);
}
