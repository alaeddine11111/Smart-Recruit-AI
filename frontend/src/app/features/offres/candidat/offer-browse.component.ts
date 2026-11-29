import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EMPTY, catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs';
import { OffreService } from '../../../core/offre.service';
import { CONTRACT_TYPES, OffreEmploi, OffreFilter } from '../../../core/offers.models';
import { OffersHubComponent } from '../offers-hub.component';
import { SrModalComponent } from '../../../shared/ui/modal/modal.component';
import { SrSelectComponent, SrSelectOption } from '../../../shared/ui/select/select.component';

@Component({
  selector: 'app-offer-browse',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe, OffersHubComponent, SrModalComponent, SrSelectComponent],
  template: `
  <section class="offers-page max-w-5xl mx-auto p-6">
    <app-offers-hub></app-offers-hub>
    <div class="offers-heading">
      <div>
        <p class="offers-eyebrow">Des opportunités pour la suite</p>
        <h1 class="font-semibold">Toutes les offres</h1>
      </div>
      <button class="filter-trigger" type="button" (click)="filtersOpen.set(true)">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path d="M4 7h16M7 12h10m-7 5h4"></path>
        </svg>
        Filtrer les offres
      </button>
    </div>

    @if (loadError()) {
      <div class="state-message" role="alert">
        <p>{{ loadError() }}</p>
        @if (loginRequired()) {
          <a routerLink="/connexion">Se connecter</a>
        }
        <button type="button" (click)="go(page())">Réessayer</button>
      </div>
    }
    @else if (loading()) { <p class="state-message">Chargement des offres…</p> }
    @else if (offers().length === 0) { <p class="state-message">Aucune offre ne correspond à ces filtres. Essayez d’en retirer un.</p> }

    <div class="offer-results grid sm:grid-cols-2 gap-4">
      @for (o of offers(); track o.id) {
        <a [routerLink]="[o.id]" class="offer-card border rounded p-4 block hover:bg-surface">
          <h2 class="font-semibold">{{ o.titre }}</h2>
          <p class="text-sm text-muted">{{ o.entrepriseNom }} · {{ o.localisation }} · {{ contractLabel(o.typeContrat) }}</p>
          <div class="flex flex-wrap gap-1 my-2">
            @for (c of o.competences.slice(0, 5); track c) { <span class="bg-surface rounded px-2 py-0.5 text-xs">{{ c }}</span> }
          </div>
          <p class="text-xs text-muted">Publiée le {{ o.datePublication | date:'dd/MM/yyyy' }}</p>
        </a>
      }
    </div>

    @if (totalPages() > 1) {
      <div class="offer-pagination flex gap-2 mt-6 items-center">
        <button (click)="go(page() - 1)" [disabled]="page() === 0" class="border rounded px-3 py-1 disabled:opacity-40">Précédent</button>
        <span>Page {{ page() + 1 }} sur {{ totalPages() }}</span>
        <button (click)="go(page() + 1)" [disabled]="page() + 1 >= totalPages()" class="border rounded px-3 py-1 disabled:opacity-40">Suivant</button>
      </div>
    }

    <sr-modal [open]="filtersOpen()" title="Filtrer les offres" (closed)="filtersOpen.set(false)">
      <form sr-modal-content [formGroup]="filters" class="offer-filters">
        <label>Titre du poste
          <input formControlName="titre" placeholder="Ex. développeur web">
        </label>
        <label>Localisation
          <input formControlName="localisation" placeholder="Ex. Tunis ou télétravail">
        </label>
        <label>Compétences
          <input formControlName="competencesText" placeholder="Ex. Java, Angular">
        </label>
        <sr-select
          formControlName="typeContrat"
          label="Type de contrat"
          [options]="contractOptions"
        ></sr-select>
      </form>
      <div sr-modal-footer>
        <button class="filter-clear" type="button" (click)="filters.reset()">Effacer les filtres</button>
        <button class="filter-apply" type="button" (click)="filtersOpen.set(false)">Voir les offres</button>
      </div>
    </sr-modal>
  </section>`,
  styles: [`
    :host { display: block; }
    .offers-page { max-width: 72rem; margin: 0 auto; padding: 1.5rem; }
    .offers-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; margin: 0 0 24px; }
    .offers-page h1 { margin: 0; color: var(--color-ink); }
    .offers-eyebrow { margin: 0 0 .35rem; color: var(--color-primary); font-size: .82rem; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }
    .filter-trigger { display: inline-flex; min-height: 46px; align-items: center; gap: .55rem; padding: .65rem 1rem; border: 1px solid var(--color-border); border-radius: 999px; background: rgba(255,255,255,.82); color: var(--color-primary); font: inherit; font-weight: 600; cursor: pointer; }
    .filter-trigger:hover { border-color: var(--color-primary); background: var(--color-surface); }
    .offer-filters {
      display: grid;
      gap: 18px;
    }
    .offer-filters label { display: grid; gap: 7px; color: var(--color-ink); font-size: 14px; font-weight: 600; }
    .offer-filters input {
      min-width: 0;
      border: 1px solid var(--color-border);
      border-radius: 12px;
      background: var(--color-white);
      color: var(--color-ink);
      font: inherit;
    }
    .offer-filters input:focus { border-color: var(--color-primary); outline: 2px solid color-mix(in srgb, var(--color-primary) 20%, transparent); }
    .offer-results { gap: 20px; }
    .offer-card {
      min-height: 100%;
      border-color: rgba(255, 255, 255, .8);
      border-radius: 20px;
      background: rgba(255, 255, 255, .68);
      box-shadow: 0 8px 28px rgba(22, 88, 35, .07);
      color: var(--color-ink);
      text-decoration: none;
      transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
    }
    .offer-card:hover { transform: translateY(-2px); border-color: var(--color-secondary); background: rgba(255, 255, 255, .82); box-shadow: 0 12px 32px rgba(22, 88, 35, .12); }
    .offer-card h2 { margin: 0 0 .45rem; color: var(--color-ink); }
    .offer-card p { margin-top: .5rem; }
    .offer-card span { border-radius: 999px; background: var(--color-surface); color: var(--color-primary); }
    .state-message { padding: 1rem 1.25rem; border-radius: 14px; background: rgba(255, 255, 255, .62); color: var(--color-muted); }
    .offers-page > div:last-child button {
      min-height: 42px;
      padding: .5rem 1rem;
      border: 1px solid var(--color-border);
      border-radius: 999px;
      background: var(--color-white);
      color: var(--color-primary);
      font: inherit;
      cursor: pointer;
    }
    .offers-page > div:last-child button:not(:disabled):hover { background: var(--color-surface); border-color: var(--color-primary); }
    .filter-clear, .filter-apply { min-height: 42px; padding: .55rem 1rem; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-white); color: var(--color-primary); font: inherit; font-weight: 600; cursor: pointer; }
    .filter-apply { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-white); }
    .filter-apply:hover { background: var(--color-primary-hover); }
    .filter-clear:hover { background: var(--color-surface); }
    @media (max-width: 640px) {
      .offers-page { padding: 1rem; }
      .offers-heading { align-items: flex-start; flex-direction: column; }
    }
    @media (prefers-reduced-motion: reduce) { .offer-card { transition: none; } }
  `]
})
export class OfferBrowseComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(OffreService);

  readonly contractOptions: SrSelectOption[] = [
    { label: 'Tous les contrats', value: '' },
    ...CONTRACT_TYPES.map(type => ({ label: this.contractLabel(type), value: type })),
  ];
  readonly filtersOpen = signal(false);
  offers = signal<OffreEmploi[]>([]);
  page = signal(0);
  totalPages = signal(0);
  loading = signal(false);
  loadError = signal<string | null>(null);
  loginRequired = signal(false);

  contractLabel(type: string): string {
    const labels: Record<string, string> = {
      CDI: 'CDI',
      CDD: 'CDD',
      STAGE: 'Stage',
      FREELANCE: 'Indépendant',
      ALTERNANCE: 'Alternance',
    };
    return labels[type] ?? type;
  }

  filters = this.fb.nonNullable.group({ titre: [''], localisation: [''], competencesText: [''], typeContrat: [''] });

  ngOnInit() {
    this.filters.valueChanges.pipe(
      debounceTime(350),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      tap(() => {
        this.page.set(0);
        this.loading.set(true);
        this.loadError.set(null);
        this.loginRequired.set(false);
      }),
      switchMap(() => this.svc.search(this.currentFilter(), 0).pipe(
        catchError((error: unknown) => {
          this.handleLoadError(error);
          return EMPTY;
        })
      ))   // switchMap cancels stale requests
    ).subscribe(r => this.apply(r));
    this.go(0);
  }

  go(p: number) {
    this.loading.set(true);
    this.loadError.set(null);
    this.loginRequired.set(false);
    this.svc.search(this.currentFilter(), p).subscribe({
      next: r => this.apply(r),
      error: (error: unknown) => this.handleLoadError(error),
    });
  }

  private currentFilter(): OffreFilter {
    const v = this.filters.getRawValue();
    return {
      titre: v.titre, localisation: v.localisation, typeContrat: v.typeContrat as OffreFilter['typeContrat'],
      competences: v.competencesText.split(',').map(s => s.trim()).filter(Boolean)
    };
  }
  private apply(r: { content: OffreEmploi[]; page: number; totalPages: number }) {
    this.offers.set(r.content);
    this.page.set(r.page);
    this.totalPages.set(r.totalPages);
    this.loading.set(false);
  }

  private handleLoadError(error: unknown): void {
    this.loading.set(false);
    this.loginRequired.set(error instanceof HttpErrorResponse && error.status === 401);
    if (this.loginRequired()) {
      this.loadError.set('Connectez-vous pour consulter les offres d’emploi.');
    } else if (error instanceof HttpErrorResponse && error.status === 403) {
      this.loadError.set('Votre compte ne permet pas de consulter ces offres.');
    } else {
      this.loadError.set('Impossible de charger les offres. Vérifiez la connexion au service, puis réessayez.');
    }
  }
}
