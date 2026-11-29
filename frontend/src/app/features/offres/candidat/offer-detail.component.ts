import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OffreService } from '../../../core/offre.service';
import { EntrepriseService } from '../../../core/entreprise.service';
import { Entreprise, OffreEmploi } from '../../../core/offers.models';
import { CandidatureService } from '../../../core/candidature.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-offer-detail',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
  <section class="offer-detail max-w-3xl mx-auto p-6">
    <a routerLink="/offres" class="offer-back-link text-primary">← Retour aux offres</a>
    @if (notFound()) {
      <p class="mt-6">Cette offre n’est plus disponible.</p>
    } @else if (offer(); as o) {
      <header class="offer-title-block">
        <h1>{{ o.titre }}</h1>
        <p class="offer-meta">{{ o.entrepriseNom }} · {{ o.localisation }} · {{ contractLabel(o.typeContrat) }}</p>
        @if (o.salaireMin || o.salaireMax) {
          <p class="offer-salary">Salaire : {{ o.salaireMin ?? '?' }} – {{ o.salaireMax ?? '?' }} {{ o.devise }}</p>
        }
        <div class="offer-skills">
          @for (c of o.competences; track c) { <span>{{ c }}</span> }
        </div>
        <p class="offer-published">Publiée le {{ o.datePublication | date:'dd/MM/yyyy' }}</p>
      </header>
      <p class="offer-description whitespace-pre-line">{{ o.description }}</p>

      <button
        type="button"
        class="apply-button bg-primary hover:bg-primary-hover text-white rounded px-4 py-2 mt-6 disabled:opacity-50"
        [class.apply-button--applied]="applied()"
        (click)="apply()"
        [disabled]="applying() || applied()">
        {{ applying() ? 'Candidature en cours…' : applied() ? 'Candidature envoyée' : 'Postuler' }}
      </button>
      @if (applicationMessage()) {
        <p class="mt-3" [class.text-danger]="applicationError()" [class.text-primary]="!applicationError()" role="alert">
          {{ applicationMessage() }}
        </p>
      }

      @if (company(); as c) {
        <div class="company-card border rounded p-4 mt-8">
          <h2>À propos de {{ c.nom }}</h2>
          <p class="text-sm text-muted">{{ c.secteur }} {{ c.ville ? '· ' + c.ville : '' }}</p>
          <p class="mt-2">{{ c.description }}</p>
        </div>
      }
    }
  </section>`,
  styles: [`
    :host { display: block; }
    .offer-detail { max-width: 56rem; margin: 0 auto; padding: 1.5rem; }
    .offer-back-link { display: inline-flex; margin-bottom: 1rem; color: var(--color-primary); font-weight: 600; text-decoration: none; }
    .offer-back-link:hover { text-decoration: underline; }
    .offer-title-block,
    .offer-description,
    .company-card {
      border: 1px solid rgba(255, 255, 255, .78);
      border-radius: 20px;
      background: rgba(255, 255, 255, .68);
      box-shadow: 0 8px 32px rgba(22, 88, 35, .07);
      backdrop-filter: blur(12px);
    }
    .offer-title-block { padding: 28px; }
    .offer-title-block h1 { margin: 0; color: var(--color-ink); }
    .offer-meta { margin: .6rem 0 0; color: var(--color-muted); font-weight: 500; }
    .offer-salary { margin: .75rem 0 0; color: var(--color-primary); font-weight: 600; }
    .offer-skills { display: flex; flex-wrap: wrap; gap: .55rem; margin-top: 1.25rem; }
    .offer-skills span { padding: .4rem .8rem; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-surface); color: var(--color-primary); font-size: .9rem; font-weight: 500; }
    .offer-published { margin: 1.1rem 0 0; color: var(--color-muted); font-size: .875rem; }
    .offer-description { margin-top: 20px; padding: 24px; color: var(--color-ink); line-height: 1.75; }
    .apply-button { min-height: 48px; margin-top: 20px; padding: .75rem 1.5rem; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-white); font: inherit; font-weight: 600; cursor: pointer; transition: background 180ms ease, transform 180ms ease; }
    .apply-button:hover:not(:disabled) { transform: translateY(-1px); background: var(--color-primary-hover); }
    .apply-button:disabled { cursor: not-allowed; opacity: .7; }
    .apply-button--applied { background: var(--color-secondary); }
    .company-card { margin-top: 24px; padding: 24px; }
    .company-card h2 { margin: 0; color: var(--color-ink); }
    .company-card p:last-child { margin-bottom: 0; }
    @media (max-width: 640px) {
      .offer-detail { padding: 1rem; }
      .offer-title-block { padding: 20px; }
      .offer-description, .company-card { padding: 18px; }
    }
    @media (prefers-reduced-motion: reduce) { .apply-button { transition: none; } }
  `]
})
export class OfferDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private offres = inject(OffreService);
  private entreprises = inject(EntrepriseService);
  private candidatures = inject(CandidatureService);

  offer = signal<OffreEmploi | null>(null);
  company = signal<Entreprise | null>(null);
  notFound = signal(false);
  applying = signal(false);
  applied = signal(false);
  applicationError = signal(false);
  applicationMessage = signal('');

  contractLabel(type: string): string {
    const labels: Record<string, string> = {
      CDI: 'CDI', CDD: 'CDD', STAGE: 'Stage', FREELANCE: 'Indépendant', ALTERNANCE: 'Alternance',
    };
    return labels[type] ?? type;
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.offres.getPublished(id).subscribe({
      next: o => { this.offer.set(o); this.entreprises.getById(o.entrepriseId).subscribe(c => this.company.set(c)); },
      error: () => this.notFound.set(true)
    });
  }

  apply() {
    const offer = this.offer();
    if (!offer || this.applying() || this.applied()) return;

    this.applying.set(true);
    this.applicationError.set(false);
    this.applicationMessage.set('');
    this.candidatures.apply(offer.id).subscribe({
      next: () => {
        this.applying.set(false);
        this.applied.set(true);
        this.applicationMessage.set('Votre candidature a bien été envoyée.');
      },
      error: (error: HttpErrorResponse) => {
        this.applying.set(false);
        this.applicationError.set(true);
        if (error.status === 409) {
          this.applied.set(true);
          this.applicationMessage.set('Vous avez déjà postulé à cette offre.');
        } else if (error.status === 401 || error.status === 403) {
          this.applicationMessage.set('Connectez-vous avec un compte candidat pour postuler.');
        } else if (error.status === 404) {
          this.notFound.set(true);
          this.applicationMessage.set('Cette offre n’est plus disponible.');
        } else {
          this.applicationMessage.set(error.error?.detail || 'Impossible d’envoyer votre candidature. Réessayez.');
        }
      }
    });
  }
}
