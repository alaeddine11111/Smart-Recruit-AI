import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CandidatureService } from '../../core/candidature.service';
import { OffreExterneService } from '../../core/offre-externe.service';
import { Candidature, CandidatureExterne } from '../../core/offers.models';
import { SrBadgeComponent } from '../../shared/ui/badge/badge.component';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [RouterLink, DatePipe, SrBadgeComponent],
  template: `
  <section class="applications-page">
    <a routerLink="/offres" class="back-link">← Retour aux offres</a>
    <h1>Mes candidatures</h1>

    <section aria-labelledby="internal-applications-heading">
      <h2 id="internal-applications-heading">Candidatures sur la plateforme</h2>
      @if (internalLoading()) {
        <p class="state" role="status">Chargement des candidatures…</p>
      } @else if (internalError()) {
        <p class="state error" role="alert">{{ internalError() }}</p>
      } @else if (applications().length === 0) {
        <p class="state">Vous n’avez pas encore candidaté à une offre de la plateforme.</p>
      } @else {
      <div class="application-list">
        @for (application of applications(); track application.id) {
          <article class="application-card">
            <div>
              <h2>{{ application.offre?.titre || 'Offre indisponible' }}</h2>
              <p class="meta">
                {{ application.offre?.entrepriseNom || 'Entreprise indisponible' }}
                @if (application.offre?.localisation) { · {{ application.offre?.localisation }} }
              </p>
              <p class="date">Candidature envoyée le {{ application.dateCandidature | date:'dd/MM/yyyy à HH:mm' }}</p>
            </div>
            <div class="actions">
              <sr-badge [variant]="application.statut === 'ACCEPTED' ? 'accepted' : application.statut === 'REJECTED' ? 'rejected' : 'pending'">
                {{ statusLabel(application.statut) }}
              </sr-badge>
              @if (application.offre) {
                <a [routerLink]="['/offres', application.offreId]" class="offer-link">Voir l’offre</a>
              }
            </div>
          </article>
        }
      </div>
      }
    </section>

    <section aria-labelledby="external-applications-heading">
      <h2 id="external-applications-heading">Candidatures sur des sites externes</h2>
      @if (externalLoading()) {
        <p class="state" role="status">Chargement de l’historique des redirections…</p>
      } @else if (externalError()) {
        <p class="state error" role="alert">{{ externalError() }}</p>
      } @else if (externalApplications().length === 0) {
        <p class="state">Aucune redirection vers un site externe pour le moment.</p>
      } @else {
        <div class="application-list">
          @for (application of externalApplications(); track application.id) {
            <article class="application-card">
              <div>
                <h3>{{ application.titre }}</h3>
                <p class="meta">{{ application.entreprise || 'Entreprise non précisée' }} · via {{ application.source }}</p>
                <p class="date">Lien ouvert le {{ application.dateClic | date:'dd/MM/yyyy à HH:mm' }}</p>
              </div>
              <div class="actions">
                <sr-badge variant="redirected">Redirection effectuée</sr-badge>
                <a [href]="application.urlExterne" target="_blank" rel="noopener noreferrer" class="offer-link">
                  Ouvrir la page de candidature
                </a>
              </div>
            </article>
          }
        </div>
      }
    </section>
  </section>`,
  styles: `
    .applications-page { max-width: 72rem; margin: 0 auto; padding: 2rem 1.5rem 3rem; }
    .back-link, .offer-link { color: var(--color-primary); font-weight: 600; text-decoration: none; }
    .back-link:hover, .offer-link:hover { text-decoration: underline; }
    h1 { margin: .75rem 0 1.5rem; }
    section + section { margin-top: 2.5rem; }
    section h2 { margin: 0 0 1rem; }
    .state { padding: 1rem 1.25rem; border: 1px solid var(--color-border); border-radius: 16px; background: rgba(255,255,255,.7); color: var(--color-muted); }
    .error { color: var(--color-danger); }
    .application-list { display: grid; gap: 1rem; }
    .application-card { display: flex; justify-content: space-between; gap: 1.5rem; padding: 1.35rem 1.5rem; background: rgba(255,255,255,.68); border: 1px solid rgba(255,255,255,.85); border-radius: 18px; box-shadow: 0 8px 28px rgba(22,88,35,.06); backdrop-filter: blur(12px); }
    .application-card h2, .application-card h3 { margin: 0; color: var(--color-ink); }
    .meta, .date { margin: 0.35rem 0 0; color: var(--color-muted); }
    .actions { display: flex; align-items: flex-end; flex-direction: column; gap: 0.75rem; }
    @media (max-width: 600px) { .application-card { flex-direction: column; } .actions { align-items: flex-start; } }
  `
})
export class ApplicationsPage implements OnInit {
  private candidatures = inject(CandidatureService);
  private externalCandidatures = inject(OffreExterneService);
  applications = signal<Candidature[]>([]);
  externalApplications = signal<CandidatureExterne[]>([]);
  internalLoading = signal(true);
  externalLoading = signal(true);
  internalError = signal('');
  externalError = signal('');

  ngOnInit() {
    this.candidatures.mes().subscribe({
      next: applications => {
        this.applications.set(applications);
        this.internalLoading.set(false);
      },
      error: () => {
        this.internalError.set('Impossible de charger vos candidatures. Réessayez.');
        this.internalLoading.set(false);
      }
    });
    this.externalCandidatures.myExternalApplications().subscribe({
      next: applications => {
        this.externalApplications.set(applications);
        this.externalLoading.set(false);
      },
      error: () => {
        this.externalError.set('Impossible de charger l’historique des redirections. Réessayez.');
        this.externalLoading.set(false);
      }
    });
  }

  statusLabel(status: Candidature['statut']): string {
    if (status === 'ACCEPTED') return 'Acceptée';
    if (status === 'REJECTED') return 'Refusée';
    return 'En attente';
  }
}
