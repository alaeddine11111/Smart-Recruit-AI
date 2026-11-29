import { UpperCasePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { OffreExterneService } from '../../../core/offre-externe.service';
import { ExternalOffre } from '../../../core/offers.models';
import { OffersHubComponent } from '../offers-hub.component';

@Component({
  selector: 'app-external-offers',
  standalone: true,
  imports: [ReactiveFormsModule, UpperCasePipe, OffersHubComponent],
  template: `
  <section class="external-offers-page max-w-5xl mx-auto p-6">
    <app-offers-hub></app-offers-hub>
    <h1 class="font-semibold my-4">Offres de sites externes</h1>
    <p class="text-sm text-muted mb-4">Ces offres sont publiées par des sites tiers. Vous postulerez directement sur leur plateforme.</p>

    <form [formGroup]="form" (ngSubmit)="search()" class="external-search flex flex-wrap gap-3 mb-6">
      <input formControlName="q" placeholder="Mots-clés (ex. développeur Java)" class="border rounded px-3 py-2 flex-1 min-w-48" />
      <input formControlName="location" placeholder="Localisation (facultative)" class="border rounded px-3 py-2" />
      <button class="bg-primary hover:bg-primary-hover text-white rounded px-4 py-2">Rechercher</button>
    </form>

    @if (loading()) { <p>Recherche en cours…</p> }
    @else if (searched() && results().length === 0) { <p class="text-muted">Aucune offre externe trouvée. Essayez des mots-clés plus généraux.</p> }

    <div class="grid gap-4">
      @for (o of results(); track o.id) {
        <article class="external-offer-card border rounded p-4">
          <h2 class="font-semibold">{{ o.titre }}</h2>
          @if (o.langueSource) {
            <p class="text-xs text-muted">Traduit depuis {{ o.langueSource | uppercase }}</p>
          }
          <p class="text-sm text-muted">{{ o.entreprise }} · {{ o.localisation }} · source : {{ o.source }}</p>
          <p class="text-sm mt-2 line-clamp-3">{{ o.description }}</p>
          <a [href]="o.urlExterne" target="_blank" rel="noopener noreferrer"
             (click)="trackApplication(o)"
             class="external-apply sr-btn sr-btn--primary sr-btn--sm inline-block mt-3">Postuler sur {{ o.source }}</a>
        </article>
      }
    </div>
    @if (trackingError()) {
      <p class="mt-4 text-danger" role="alert">{{ trackingError() }}</p>
    }
  </section>`,
  styles: [`
    :host { display: block; }
    .external-offers-page { max-width: 72rem; margin: 0 auto; padding: 1.5rem; }
    .external-offers-page h1 { margin: 0 0 .5rem; }
    .external-search { padding: 18px; border: 1px solid var(--color-border); border-radius: 18px; background: rgba(255, 255, 255, .72); }
    .external-search input { min-height: 46px; border-color: var(--color-border); border-radius: 12px; background: var(--color-white); color: var(--color-ink); font: inherit; }
    .external-search input:focus { border-color: var(--color-primary); outline: 2px solid color-mix(in srgb, var(--color-primary) 20%, transparent); }
    .external-search button { min-height: 46px; padding: .65rem 1.25rem; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-white); font: inherit; font-weight: 600; cursor: pointer; }
    .external-search button:hover { background: var(--color-primary-hover); }
    .external-offers-page > p { color: var(--color-muted); }
    .external-offer-card {
      padding: 24px;
      border-color: rgba(255, 255, 255, .8);
      border-radius: 20px;
      background: rgba(255, 255, 255, .68);
      box-shadow: 0 8px 32px rgba(22, 88, 35, .07);
      backdrop-filter: blur(12px);
    }
    .external-offer-card h2 { margin: 0; color: var(--color-ink); }
    .external-offer-card p { color: var(--color-muted); }
    .external-apply { display: inline-flex; min-height: 42px; align-items: center; padding: .55rem 1rem; border: 1px solid var(--color-primary); border-radius: 999px; color: var(--color-primary); font-weight: 600; text-decoration: none; }
    .external-apply:hover { background: var(--color-primary); color: var(--color-white); }
    @media (max-width: 640px) {
      .external-offers-page { padding: 1rem; }
      .external-offer-card { padding: 18px; }
      .external-search { display: grid; padding: 14px; }
    }
  `]
})
export class ExternalOffersComponent {
  private fb = inject(FormBuilder);
  private svc = inject(OffreExterneService);

  form = this.fb.nonNullable.group({ q: [''], location: [''] });
  results = signal<ExternalOffre[]>([]);
  loading = signal(false);
  searched = signal(false);
  trackingError = signal('');

  search() {
    const { q, location } = this.form.getRawValue();
    this.loading.set(true);
    this.svc.search(q, location).subscribe({
      next: r => { this.results.set(r); this.loading.set(false); this.searched.set(true); },
      error: () => { this.results.set([]); this.loading.set(false); this.searched.set(true); }
    });
  }

  trackApplication(offer: ExternalOffre) {
    this.trackingError.set('');
    this.svc.trackApplication({
      offreId: offer.id,
      titre: offer.titre,
      entreprise: offer.entreprise,
      urlExterne: offer.urlExterne,
      source: offer.source
    }).subscribe({
      error: () => this.trackingError.set('L’offre s’est ouverte, mais le clic n’a pas pu être ajouté à votre historique.')
    });
  }
}
