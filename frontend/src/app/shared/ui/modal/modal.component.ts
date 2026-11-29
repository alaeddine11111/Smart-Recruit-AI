import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'sr-modal',
  standalone: true,
  template: `
    @if (open) {
      <div class="sr-modal__backdrop" (click)="close()">
        <section class="sr-modal" role="dialog" aria-modal="true" [attr.aria-label]="title" (click)="$event.stopPropagation()">
          <header class="sr-modal__header">
            <h2>{{ title }}</h2>
            <button type="button" class="sr-modal__close" aria-label="Fermer la fenêtre" (click)="close()">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"
                   stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <path d="M5 5l14 14M19 5L5 19"></path>
              </svg>
            </button>
          </header>
          <div class="sr-modal__content"><ng-content select="[sr-modal-content]"></ng-content></div>
          <footer class="sr-modal__footer"><ng-content select="[sr-modal-footer]"></ng-content></footer>
        </section>
      </div>
    }
  `,
  styles: [`
    :host { display: contents; }
    .sr-modal__backdrop {
      position: fixed; inset: 0; z-index: 1200; display: grid; place-items: center; padding: 1rem;
      background: color-mix(in srgb, var(--color-ink) 45%, transparent);
      animation: sr-fade-in 180ms ease-out both;
    }
    .sr-modal {
      width: min(100%, 34rem); max-height: min(85vh, 48rem); overflow: auto;
      border: 1px solid rgba(255, 255, 255, .8); border-radius: 20px;
      background: rgba(255, 255, 255, .9); color: var(--color-ink);
      box-shadow: 0 1rem 3rem rgba(22, 88, 35, .16);
      backdrop-filter: blur(16px);
      animation: sr-scale-in 180ms ease-out both;
    }
    .sr-modal__header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem 1.25rem; border-bottom: 1px solid var(--color-border); }
    h2 { margin: 0; }
    .sr-modal__close { border: 0; background: transparent; color: var(--color-muted); font: inherit; font-size: 1.5rem; cursor: pointer; }
    .sr-modal__content { padding: 1.25rem; }
    .sr-modal__footer { display: flex; justify-content: flex-end; gap: .65rem; padding: 1rem 1.25rem; border-top: 1px solid var(--color-border); }
    @supports not (backdrop-filter: blur(16px)) {
      .sr-modal { background: rgba(255, 255, 255, .96); }
    }
    @keyframes sr-fade-in { from { opacity: 0; } to { opacity: 1; } }
    @keyframes sr-scale-in { from { opacity: 0; transform: scale(.97); } to { opacity: 1; transform: scale(1); } }
    @media (prefers-reduced-motion: reduce) { .sr-modal__backdrop, .sr-modal { animation: none; } }
  `],
})
export class SrModalComponent {
  @Input() open = false;
  @Input() title = '';
  @Output() closed = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open) this.close();
  }

  close(): void {
    this.closed.emit();
  }
}
