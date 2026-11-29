import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sr-pagination',
  standalone: true,
  template: `
    <nav class="sr-pagination" aria-label="Pagination">
      <button class="sr-pagination__arrow" type="button" [disabled]="currentPage <= 1" (click)="changePage(currentPage - 1)">Précédent</button>
      <span>Page {{ currentPage }} sur {{ totalPages }}</span>
      <button class="sr-pagination__arrow" type="button" [disabled]="currentPage >= totalPages" (click)="changePage(currentPage + 1)">Suivant</button>
    </nav>
  `,
  styles: [`
    .sr-pagination { display: flex; align-items: center; justify-content: center; gap: .75rem; color: var(--color-muted); }
    .sr-pagination__arrow { min-height: 40px; padding: .45rem .9rem; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-white); color: var(--color-primary); font: inherit; cursor: pointer; }
    .sr-pagination__arrow:hover:not(:disabled) { border-color: var(--color-primary); background: var(--color-surface); }
    .sr-pagination__arrow:disabled { opacity: .45; cursor: not-allowed; }
  `],
})
export class SrPaginationComponent {
  @Input() currentPage = 1;
  @Input() totalPages = 1;
  @Output() pageChange = new EventEmitter<number>();

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) this.pageChange.emit(page);
  }
}
