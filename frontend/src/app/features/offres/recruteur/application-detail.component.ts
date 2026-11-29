import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from '../../../core/auth.service';
import { CandidatureService } from '../../../core/candidature.service';
import { CvService } from '../../../core/cv.service';
import { ProfilService } from '../../../core/profil.service';
import { CvInfo, Profil, RecruiterCandidate } from '../../../core/models';
import { ApplicationStatus, RecruiterCandidature } from '../../../core/offers.models';

@Component({
  selector: 'app-recruiter-application-detail',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
  <section class="max-w-4xl mx-auto p-6">
    <a routerLink="/recruteur/candidatures" class="text-primary">← Retour aux candidatures</a>
    @if (loading()) {
      <p class="border rounded p-4 mt-4" role="status">Chargement des détails de la candidature…</p>
    } @else if (error()) {
      <p class="border rounded p-4 mt-4 text-danger" role="alert">{{ error() }}</p>
    } @else if (application(); as item) {
      <h1 class="font-semibold mt-4">{{ item.offre.titre }}</h1>
      <p class="text-muted">Applied {{ item.dateCandidature | date:'dd/MM/yyyy HH:mm' }}</p>
      <p class="mt-2">Statut : <strong>{{ statusLabel(item.statut) }}</strong></p>

      <section class="card">
        <h2>Candidat</h2>
        <dl>
          <div><dt>Nom</dt><dd>
            @if (candidate()?.nom; as name) { {{ name }} }
            @else if (candidateError()) { {{ candidateError() }} }
            @else { Nom non renseigné. }
          </dd></div>
          <div><dt>E-mail</dt><dd>{{ candidate()?.email || item.candidateEmail }}</dd></div>
          <div><dt>Téléphone</dt><dd>{{ contactValue(candidate()?.telephone, profile()?.telephone) }}</dd></div>
          <div><dt>Localisation</dt><dd>{{ contactValue(candidate()?.localisation, profile()?.localisation) }}</dd></div>
        </dl>
        @if (candidateError()) { <p class="data-error" role="alert">{{ candidateError() }}</p> }
      </section>

      <section class="card">
        <h2>Compétences validées</h2>
        @if (profileError()) { <p class="data-error" role="alert">{{ profileError() }}</p> }
        @else {
          <div class="chips">
            @for (skill of profile()?.competencesValidees ?? []; track $index) {
              <span class="chip">{{ skill.nom }}{{ skill.categorie ? ' · ' + skill.categorie : '' }}</span>
            } @empty { <p>{{ profile() ? 'Aucune compétence validée enregistrée.' : profileMissing() ? 'Aucun profil enregistré pour ce candidat.' : 'Aucune compétence validée enregistrée.' }}</p> }
          </div>
        }
      </section>

      <section class="card">
        <h2>Formation et études</h2>
        @if (profileError()) { <p class="data-error" role="alert">{{ profileError() }}</p> }
        @else {
          @for (formation of profile()?.formations ?? []; track $index) {
            <article class="record">
              <strong>{{ formation.diplome || 'Diplôme non précisé' }}</strong>
              <p>{{ formation.etablissement || 'Établissement non précisé' }} · {{ formation.dateDebut }} – {{ formation.dateFin }}</p>
            </article>
          } @empty { <p>{{ profile() ? 'Aucune formation renseignée.' : profileMissing() ? 'Aucun profil enregistré pour ce candidat.' : 'Aucune formation renseignée.' }}</p> }
        }
      </section>

      <section class="card">
        <h2>Expérience professionnelle</h2>
        @if (profileError()) { <p class="data-error" role="alert">{{ profileError() }}</p> }
        @else {
          @for (experience of profile()?.experiences ?? []; track $index) {
            <article class="record">
              <strong>{{ experience.poste || 'Poste non précisé' }}</strong>
              <p>{{ experience.entreprise || 'Entreprise non précisée' }} · {{ experience.dateDebut }} – {{ experience.dateFin }}</p>
              @if (experience.description) { <p>{{ experience.description }}</p> }
            </article>
          } @empty { <p>{{ profile() ? 'Aucune expérience professionnelle renseignée.' : profileMissing() ? 'Aucun profil enregistré pour ce candidat.' : 'Aucune expérience professionnelle renseignée.' }}</p> }
        }
      </section>

      <section class="card">
        <h2>Curriculum vitæ</h2>
        @if (cvError()) {
          <p class="data-error" role="alert">{{ cvError() }}</p>
        } @else if (cv(); as info) {
          <p>{{ info.nomFichier }} · {{ (info.taille / 1024) | number:'1.0-0' }} Ko · déposé le {{ info.dateDepot | date:'dd/MM/yyyy' }}</p>
        } @else { <p>Aucun CV n’est enregistré pour ce candidat.</p> }
      </section>

      <section class="card">
        <h2>Offre concernée</h2>
        <p>{{ item.offre.titre }} · {{ item.offre.entrepriseNom }}</p>
        <p>{{ item.offre.localisation }} · {{ item.offre.typeContrat }}</p>
      </section>

      @if (message()) {
        <p class="mt-4" [class.text-primary]="!actionError()" [class.text-danger]="actionError()" role="status">{{ message() }}</p>
      }
      <div class="actions">
        <button type="button" (click)="setStatus('PENDING')" [disabled]="saving()" class="border rounded px-4 py-2">Mettre en attente</button>
        <button type="button" (click)="setStatus('ACCEPTED')" [disabled]="saving()" class="rounded px-4 py-2 bg-primary hover:bg-primary-hover text-white">Accepter</button>
        <button type="button" (click)="setStatus('REJECTED')" [disabled]="saving()" class="rounded px-4 py-2 bg-danger text-white">Refuser</button>
      </div>
    }
  </section>`,
  styles: `
    :host { display: block; }
    section.max-w-4xl { max-width: 72rem; margin: 0 auto; padding: 1.5rem; }
    .card { margin-top: 1.25rem; padding: 1.25rem; border: 1px solid rgba(255,255,255,.85); border-radius: 18px; background: rgba(255,255,255,.7); box-shadow: 0 8px 30px rgba(22,88,35,.06); backdrop-filter: blur(12px); }
    .card h2 { margin: 0 0 .75rem; }
    dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap: .75rem 1rem; }
    dt { color: var(--color-muted); font-size: .9rem; }
    dd { margin: .15rem 0 0; overflow-wrap: anywhere; font-weight: 600; }
    .chips, .actions { display: flex; flex-wrap: wrap; gap: .5rem; }
    .chip { padding: .25rem .65rem; border: 1px solid var(--color-border); border-radius: 999px; }
    .record { padding: .65rem 0; border-bottom: 1px solid var(--color-border); }
    .record:last-child { border-bottom: 0; }
    .record p { margin: .25rem 0 0; }
    .actions { margin-top: 1.25rem; }
    .actions button { min-height: 42px; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-white); color: var(--color-ink); font: inherit; font-weight: 600; cursor: pointer; }
    .actions button:hover:not(:disabled) { background: var(--color-surface); }
    .data-error { margin-top: .65rem; color: var(--color-danger); }
  `
})
export class ApplicationDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly applications = inject(CandidatureService);
  private readonly auth = inject(AuthService);
  private readonly profiles = inject(ProfilService);
  private readonly cvs = inject(CvService);

  readonly application = signal<RecruiterCandidature | null>(null);
  readonly candidate = signal<RecruiterCandidate | null>(null);
  readonly profile = signal<Profil | null>(null);
  readonly cv = signal<CvInfo | null>(null);
  readonly candidateError = signal('');
  readonly profileError = signal('');
  readonly cvError = signal('');
  readonly profileMissing = signal(false);
  readonly candidateRequestFailed = signal(false);
  readonly profileRequestFailed = signal(false);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly message = signal('');
  readonly actionError = signal(false);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Candidature introuvable.');
      this.loading.set(false);
      return;
    }
    this.applications.recruiterApplication(id).subscribe({
      next: application => {
        this.application.set(application);
        forkJoin({
          candidate: this.loadResult(this.auth.recruiterCandidate(id)),
          profile: this.loadResult(this.profiles.forApplication(id)),
          cv: this.loadResult(this.cvs.forApplication(id))
        }).subscribe(result => {
          this.candidate.set(result.candidate.value);
          this.profile.set(result.profile.value);
          this.cv.set(result.cv.value);
          this.candidateError.set(this.errorMessage(result.candidate.error, 'les coordonnées du candidat'));
          this.profileError.set(this.errorMessage(result.profile.error, 'le profil du candidat'));
          this.cvError.set(this.errorMessage(result.cv.error, 'le CV du candidat'));
          this.profileMissing.set(result.profile.error?.status === 404);
          this.candidateRequestFailed.set(!!result.candidate.error && result.candidate.error.status !== 404);
          this.profileRequestFailed.set(!!result.profile.error && result.profile.error.status !== 404);
          this.loading.set(false);
        });
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.status === 403 || error.status === 404
          ? 'Vous ne pouvez pas consulter cette candidature.'
          : 'Impossible de charger les détails de la candidature. Réessayez.');
        this.loading.set(false);
      }
    });
  }

  setStatus(statut: ApplicationStatus) {
    const application = this.application();
    if (!application || this.saving() || application.statut === statut) return;
    const action = statut === 'ACCEPTED' ? 'accepter' : statut === 'REJECTED' ? 'refuser' : 'mettre en attente';
    if (!confirm(`Voulez-vous vraiment ${action} cette candidature ?`)) return;

    this.saving.set(true);
    this.message.set('');
    this.applications.updateRecruiterStatus(application.id, statut).subscribe({
      next: updated => {
        this.application.set(updated);
        this.message.set(`Candidature mise à jour : ${this.statusLabel(statut).toLowerCase()}.`);
        this.actionError.set(false);
        this.saving.set(false);
      },
      error: () => {
        this.message.set('Impossible de mettre à jour cette candidature. Vous n’êtes peut-être pas propriétaire de l’offre.');
        this.actionError.set(true);
        this.saving.set(false);
      }
    });
  }

  statusLabel(status: ApplicationStatus): string {
    return status === 'PENDING' ? 'En attente' : status === 'ACCEPTED' ? 'Acceptée' : 'Refusée';
  }

  contactValue(primary: string | null | undefined, secondary: string | null | undefined): string {
    if (primary?.trim()) return primary;
    if (secondary?.trim()) return secondary;
    if (this.candidateRequestFailed()) return 'Impossible de charger les coordonnées du candidat.';
    if (this.profileRequestFailed()) return 'Impossible de charger les informations du profil.';
    return 'Non renseigné';
  }

  private loadResult<T>(request: Observable<T>): Observable<{ value: T | null; error: HttpErrorResponse | null }> {
    return request.pipe(
      map(value => ({ value, error: null })),
      catchError((error: HttpErrorResponse) => of({ value: null, error }))
    );
  }

  private errorMessage(error: HttpErrorResponse | null, dataName: string): string {
    if (!error) return '';
    if (error.status === 404) return dataName === 'les coordonnées du candidat'
      ? 'Les informations du compte candidat sont introuvables.'
      : '';
    if (error.status === 401) return `Votre session a expiré pendant le chargement : ${dataName}. Reconnectez-vous.`;
    if (error.status === 403) return `Vous n’êtes pas autorisé à consulter ${dataName} pour cette candidature.`;
    if (error.status === 0) return `Le service ${dataName} est injoignable. Vérifiez qu’il est démarré.`;
    return `Impossible de charger ${dataName} (HTTP ${error.status}). Réessayez.`;
  }
}
