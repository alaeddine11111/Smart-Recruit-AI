import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OffreService } from '../../../core/offre.service';
import { OFFER_STATUSES, OffreEmploi, OfferStatus } from '../../../core/offers.models';
import { SrBadgeComponent } from '../../../shared/ui/badge/badge.component';
import { SrSelectComponent, SrSelectOption } from '../../../shared/ui/select/select.component';

@Component({
  selector: 'app-offer-list',
  standalone: true,
  imports: [RouterLink, DatePipe, SrBadgeComponent, SrSelectComponent],
  template: `
  <section class="offer-list-page max-w-5xl mx-auto p-6">
    <div class="offer-list-heading flex items-center justify-between mb-4">
      <h1 class="font-semibold">Mes offres d’emploi</h1>
      <a routerLink="new" class="post-offer-button sr-btn sr-btn--primary">Publier une offre</a>
    </div>

    <sr-select
      class="offer-status-filter"
      label="Filtrer par statut"
      [options]="statusOptions"
      [value]="statut"
      (valueChange)="setStatusFilter($event)"
    ></sr-select>

    @if (offers().length === 0) {
      <p class="text-muted">Aucune offre pour le moment. Publiez votre première offre pour recevoir des candidatures.</p>
    } @else {
      <div class="offer-table-scroll">
        <table class="w-full text-left border-collapse">
          <thead><tr class="border-b"><th class="py-2">Intitulé</th><th>Lieu</th><th>Contrat</th><th>Statut</th><th>Créée le</th><th>Actions</th></tr></thead>
          <tbody>
          @for (o of offers(); track o.id) {
            <tr class="border-b">
              <td class="py-2 font-medium">{{ o.titre }}</td>
              <td>{{ o.localisation }}</td>
              <td>{{ contractLabel(o.typeContrat) }}</td>
              <td><sr-badge [variant]="o.statut === 'PUBLISHED' ? 'published' : o.statut === 'CLOSED' ? 'closed' : 'draft'">{{ statusLabel(o.statut) }}</sr-badge></td>
              <td>{{ o.dateCreation | date:'dd/MM/yyyy' }}</td>
              <td class="offer-actions text-right whitespace-nowrap space-x-2">
                @if (o.statut !== 'PUBLISHED') { <button (click)="setStatus(o, 'PUBLISHED')" class="text-primary">Publier</button> }
                @if (o.statut === 'PUBLISHED') { <button (click)="setStatus(o, 'CLOSED')" class="text-danger">Clôturer</button> }
                <a [routerLink]="[o.id, 'edit']" class="text-primary">Modifier</a>
                <button (click)="remove(o)" class="text-danger">Supprimer</button>
              </td>
            </tr>
          }
          </tbody>
        </table>
      </div>
      <div class="offer-pagination flex gap-2 mt-4 items-center">
        <button (click)="load(page() - 1)" [disabled]="page() === 0" class="border rounded px-3 py-1 disabled:opacity-40">Précédent</button>
        <span>Page {{ page() + 1 }} sur {{ totalPages() || 1 }}</span>
        <button (click)="load(page() + 1)" [disabled]="page() + 1 >= totalPages()" class="border rounded px-3 py-1 disabled:opacity-40">Suivant</button>
      </div>
    }
  </section>`,
  styles: [`
    :host { display: block; }
    .offer-list-page { max-width: 76rem; margin: 0 auto; padding: 1.5rem; }
    .offer-list-heading { gap: 1rem; margin-bottom: 20px; }
    .offer-list-heading h1 { margin: 0; }
    .post-offer-button { display: inline-flex; min-height: 46px; align-items: center; padding: .65rem 1.25rem; border-radius: 999px; background: var(--color-primary); color: var(--color-white); font-weight: 600; text-decoration: none; }
    .post-offer-button:hover { background: var(--color-primary-hover); }
    .offer-status-filter { width: min(100%, 20rem); min-width: 190px; margin-bottom: 16px; }
    .offer-table-scroll { overflow-x: auto; border: 1px solid var(--color-border); border-radius: 18px; background: var(--color-white); box-shadow: 0 8px 30px rgba(22, 88, 35, .06); }
    table { min-width: 760px; border-collapse: separate; border-spacing: 0; }
    thead { background: var(--color-surface); color: var(--color-ink); }
    th { padding: .9rem 1rem; font-size: .82rem; font-weight: 600; }
    td { padding: .85rem 1rem; border-bottom: 1px solid var(--color-border); color: var(--color-muted); }
    td:first-child { color: var(--color-ink); font-weight: 600; }
    tbody tr:last-child td { border-bottom: 0; }
    tbody tr:hover { background: rgba(243, 248, 241, .62); }
    .offer-actions { min-width: 230px; }
    .offer-actions button,
    .offer-actions a { display: inline-block; padding: .35rem .55rem; border: 0; border-radius: 8px; background: transparent; font: inherit; font-size: .875rem; font-weight: 600; text-decoration: none; cursor: pointer; }
    .offer-actions button:hover,
    .offer-actions a:hover { background: var(--color-surface); }
    .offer-list-page > p { padding: 1.1rem 1.25rem; border: 1px solid var(--color-border); border-radius: 16px; background: rgba(255, 255, 255, .7); color: var(--color-muted); }
    .offer-pagination { gap: 10px; margin-top: 18px; color: var(--color-muted); }
    .offer-pagination button { min-height: 40px; padding: .45rem .9rem; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-white); color: var(--color-primary); font: inherit; cursor: pointer; }
    .offer-pagination button:hover:not(:disabled) { border-color: var(--color-primary); background: var(--color-surface); }
    .offer-pagination button:disabled { opacity: .45; cursor: not-allowed; }
    @media (max-width: 640px) {
      .offer-list-page { padding: 1rem; }
      .offer-list-heading { align-items: flex-start; flex-direction: column; }
      .offer-status-filter { width: 100%; }
    }
  `]
})
export class OfferListComponent implements OnInit {
  private svc = inject(OffreService);
  statuses = OFFER_STATUSES;
  readonly statusOptions: SrSelectOption[] = [
    { label: 'Tous les statuts', value: '' },
    ...OFFER_STATUSES.map(status => ({ label: this.statusLabel(status), value: status })),
  ];
  statut: OfferStatus | '' = '';
  offers = signal<OffreEmploi[]>([]);
  page = signal(0);
  totalPages = signal(0);

  statusLabel(status: OfferStatus): string {
    if (status === 'PUBLISHED') return 'Publiée';
    if (status === 'CLOSED') return 'Clôturée';
    return 'Brouillon';
  }

  contractLabel(type: string): string {
    const labels: Record<string, string> = { CDI: 'CDI', CDD: 'CDD', STAGE: 'Stage', FREELANCE: 'Indépendant', ALTERNANCE: 'Alternance' };
    return labels[type] ?? type;
  }

  ngOnInit() { this.load(0); }

  setStatusFilter(status: string) {
    this.statut = status as OfferStatus | '';
    this.load(0);
  }

  load(p: number) {
    this.svc.mine(this.statut, p).subscribe(r => { this.offers.set(r.content); this.page.set(r.page); this.totalPages.set(r.totalPages); });
  }
  setStatus(o: OffreEmploi, s: OfferStatus) { this.svc.setStatus(o.id, s).subscribe(() => this.load(this.page())); }
  remove(o: OffreEmploi) {
    if (confirm(`Supprimer « ${o.titre} » ? Cette action est irréversible.`)) this.svc.delete(o.id).subscribe(() => this.load(this.page()));
  }
}
