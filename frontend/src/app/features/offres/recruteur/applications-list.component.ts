import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from '../../../core/auth.service';
import { CandidatureService } from '../../../core/candidature.service';
import { ApplicationStatus, OfferApplicationStats, RecruiterCandidature } from '../../../core/offers.models';
import { SrSelectComponent, SrSelectOption } from '../../../shared/ui/select/select.component';

type ApplicationRow = RecruiterCandidature & { candidateName: string };

@Component({
  selector: 'app-recruiter-applications',
  standalone: true,
  imports: [DatePipe, RouterLink, SrSelectComponent],
  template: `
  <section class="max-w-6xl mx-auto p-6">
    <h1 class="font-semibold my-4">Candidatures reçues</h1>

    <div class="grid sm:grid-cols-3 gap-3 mb-5">
      <sr-select
        label="Offre d’emploi"
        [options]="offerOptions()"
        [value]="offerFilter()"
        (valueChange)="setOfferFilter($event)"
      ></sr-select>
      <sr-select
        label="Statut"
        [options]="statusOptions"
        [value]="statusFilter()"
        (valueChange)="setStatusFilter($event)"
      ></sr-select>
      <label class="grid gap-1 text-sm">Nom ou e-mail du candidat
        <input [value]="candidateFilter()" (input)="candidateFilter.set($any($event.target).value)"
               placeholder="Rechercher un candidat" class="border rounded px-3 py-2" />
      </label>
    </div>

    @if (loading()) {
      <p class="border rounded p-4" role="status">Chargement des candidatures…</p>
    } @else if (error()) {
      <p class="border rounded p-4 text-danger" role="alert">{{ error() }}</p>
    } @else if (filteredApplications().length === 0) {
      <p class="border rounded p-4 text-muted">
        {{ applications().length ? 'Aucune candidature ne correspond à cette recherche.' : 'Vous n’avez pas encore reçu de candidature.' }}
      </p>
    } @else {
      <div class="overflow-x-auto border rounded">
        <table class="w-full text-left">
          <thead class="border-b bg-surface">
            <tr><th class="p-3">Candidat</th><th class="p-3">E-mail</th><th class="p-3">Offre</th><th class="p-3">Date</th><th class="p-3">Statut</th><th class="p-3">Détails</th></tr>
          </thead>
          <tbody>
            @for (application of filteredApplications(); track application.id) {
              <tr class="border-b">
                <td class="p-3">{{ application.candidateName }}</td>
                <td class="p-3">{{ application.candidateEmail }}</td>
                <td class="p-3">{{ application.offre.titre }}</td>
                <td class="p-3">{{ application.dateCandidature | date:'dd/MM/yyyy HH:mm' }}</td>
                <td class="p-3"><span class="status" [class]="statusClass(application.statut)">{{ statusLabel(application.statut) }}</span></td>
                <td class="p-3"><a [routerLink]="[application.id]" class="text-primary">Consulter</a></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  </section>`,
  styles: `
    :host { display: block; }
    section { max-width: 76rem; margin: 0 auto; padding: 1.5rem; }
    h1 { margin: 0 0 1.5rem; }
    label { color: var(--color-ink); font-weight: 600; }
    input {
      min-height: 44px;
      padding: .55rem .8rem;
      border: 1px solid var(--color-border);
      border-radius: 12px;
      background: rgba(255,255,255,.82);
      color: var(--color-ink);
      font: inherit;
    }
    input:focus { border-color: var(--color-primary); outline: 2px solid color-mix(in srgb, var(--color-primary) 16%, transparent); }
    table { min-width: 760px; border-collapse: separate; border-spacing: 0; background: rgba(255,255,255,.78); }
    .overflow-x-auto { overflow-x: auto; border: 1px solid var(--color-border); border-radius: 18px; box-shadow: 0 8px 30px rgba(22,88,35,.06); }
    th { background: var(--color-surface); color: var(--color-ink); font-size: .82rem; font-weight: 600; }
    td, th { padding: .85rem 1rem; border-bottom: 1px solid var(--color-border); }
    tbody tr:last-child td { border-bottom: 0; }
    tbody tr:hover { background: rgba(243,248,241,.62); }
    section > p { padding: 1rem 1.2rem; border: 1px solid var(--color-border); border-radius: 14px; background: rgba(255,255,255,.7); }
    .status { display: inline-block; border-radius: 999px; padding: .25rem .65rem; font-size: .85rem; font-weight: 700; }
    .pending { background: var(--color-surface); color: var(--color-accent); }
    .accepted { background: var(--color-surface); color: var(--color-primary); }
    .rejected { background: var(--color-surface); color: var(--color-danger); }
    @media (max-width: 640px) { section { padding: 1rem; } }
  `
})
export class ApplicationsListComponent implements OnInit {
  private readonly service = inject(CandidatureService);
  private readonly auth = inject(AuthService);
  readonly statuses: ApplicationStatus[] = ['PENDING', 'ACCEPTED', 'REJECTED'];
  readonly offers = signal<OfferApplicationStats[]>([]);
  readonly offerOptions = computed<SrSelectOption[]>(() => [
    { label: 'Toutes mes offres', value: '' },
    ...this.offers().map(offer => ({ label: offer.titre, value: offer.offreId })),
  ]);
  readonly statusOptions: SrSelectOption[] = [
    { label: 'Tous les statuts', value: '' },
    ...this.statuses.map(status => ({ label: this.statusLabel(status), value: status })),
  ];
  readonly applications = signal<ApplicationRow[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly offerFilter = signal('');
  readonly statusFilter = signal<ApplicationStatus | ''>('');
  readonly candidateFilter = signal('');
  readonly filteredApplications = computed(() => {
    const query = this.candidateFilter().trim().toLowerCase();
    return this.applications().filter(application =>
      !query || `${application.candidateName} ${application.candidateEmail}`.toLowerCase().includes(query));
  });

  ngOnInit() {
    this.service.recruiterStats().subscribe({
      next: stats => this.offers.set(stats.offers),
      error: () => this.error.set('Impossible de charger vos offres et les filtres de candidatures.')
    });
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.service.recruiterApplications({
      offreId: this.offerFilter(),
      statut: this.statusFilter()
    }).subscribe({
      next: applications => {
        if (applications.length === 0) {
          this.applications.set([]);
          this.loading.set(false);
          return;
        }
        forkJoin(applications.map(application =>
          this.auth.recruiterCandidate(application.id).pipe(
            map(candidate => ({ ...application, candidateName: candidate.nom })),
            catchError(() => of({ ...application, candidateName: 'Nom indisponible' }))
          )
        )).subscribe(rows => {
          this.applications.set(rows);
          this.loading.set(false);
        });
      },
      error: () => {
        this.error.set('Impossible de charger les candidatures. Réessayez.');
        this.loading.set(false);
      }
    });
  }

  setOfferFilter(offerId: string) {
    this.offerFilter.set(offerId);
    this.load();
  }

  setStatusFilter(status: string) {
    this.statusFilter.set(status as ApplicationStatus | '');
    this.load();
  }

  statusLabel(status: ApplicationStatus): string {
    return status === 'PENDING' ? 'En attente' : status === 'ACCEPTED' ? 'Acceptée' : 'Refusée';
  }

  statusClass(status: ApplicationStatus): string {
    return status.toLowerCase();
  }
}
