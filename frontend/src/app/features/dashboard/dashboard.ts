import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { CvService } from '../../core/cv.service';
import { ProfilService } from '../../core/profil.service';
import { CvInfo, Profil, User } from '../../core/models';
import { CandidatureService } from '../../core/candidature.service';
import { RecruiterApplicationStats } from '../../core/offers.models';
import { SrBadgeComponent } from '../../shared/ui/badge/badge.component';
import { SrChipComponent } from '../../shared/ui/chip/chip.component';
import { SrCardComponent } from '../../shared/ui/card/card.component';
import { SrEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { SrPageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { SrSkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    DatePipe,
    RouterLink,
    SrBadgeComponent,
    SrCardComponent,
    SrChipComponent,
    SrEmptyStateComponent,
    SrPageHeaderComponent,
    SrSkeletonComponent,
  ],
  templateUrl: './dashboard.html',
  styleUrls: [
    './dashboard.css',
    './dashboard-candidate.css',
    './dashboard-candidate-details.css',
    './dashboard-candidate-steps.css',
    './dashboard-roles.css',
  ],
})
export class Dashboard {
  readonly auth = inject(AuthService);
  readonly user = this.auth.user;
  private readonly profilService = inject(ProfilService);
  private readonly cvService = inject(CvService);
  private readonly candidatureService = inject(CandidatureService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  readonly me = signal<User | null>(null);
  readonly users = signal<User[] | null>(null);
  readonly adminError = signal<string | null>(null);
  readonly adminLoading = signal(false);
  readonly candidateProfile = signal<Profil | null>(null);
  readonly candidateLoading = signal(false);
  readonly candidateError = signal<string | null>(null);
  readonly candidateCv = signal<CvInfo | null>(null);
  readonly candidateCvLoading = signal(false);
  readonly candidateCvUploading = signal(false);
  readonly candidateCvProgress = signal(0);
  readonly candidateCvError = signal<string | null>(null);
  readonly recruiterStats = signal<RecruiterApplicationStats | null>(null);
  readonly recruiterStatsLoading = signal(false);
  readonly recruiterStatsError = signal<string | null>(null);
  readonly completionCount = signal(0);
  readonly skillCount = signal(0);
  readonly experienceCount = signal(0);
  readonly educationCount = signal(0);
  private countAnimationFrame: number | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.countAnimationFrame !== null) cancelAnimationFrame(this.countAnimationFrame);
    });

    const role = this.user()?.role;
    if (role === 'CANDIDAT') {
      this.candidateLoading.set(true);
      forkJoin({
        user: this.auth.me(),
        profile: this.profilService.profil(),
      }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: ({ user, profile }) => {
          this.me.set(user);
          this.candidateProfile.set(profile);
          this.animateCandidateStats(profile);
          this.candidateLoading.set(false);
        },
        error: () => {
          this.candidateError.set('Impossible de charger votre profil. Réessayez plus tard.');
          this.candidateLoading.set(false);
        },
      });

      this.candidateCvLoading.set(true);
      this.cvService.current().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: cv => {
          this.candidateCv.set(cv);
          this.candidateCvLoading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.candidateCvError.set(this.cvErrorMessage(error, 'Impossible de vérifier votre CV.'));
          this.candidateCvLoading.set(false);
        },
      });
    } else {
      this.auth.me().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: u => this.me.set(u),
      });
    }

    if (role === 'RECRUTEUR') {
      this.recruiterStatsLoading.set(true);
      this.candidatureService.recruiterStats().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: stats => {
          this.recruiterStats.set(stats);
          this.recruiterStatsLoading.set(false);
        },
        error: () => {
          this.recruiterStatsError.set('Impossible de charger les statistiques des candidatures.');
          this.recruiterStatsLoading.set(false);
        }
      });
    }

    if (role === 'ADMIN') {
      this.adminLoading.set(true);
      this.auth.users().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: list => {
          this.users.set(list);
          this.adminLoading.set(false);
        },
        error: () => {
          this.adminError.set('Impossible de charger la liste des utilisateurs.');
          this.adminLoading.set(false);
        },
      });
    }
  }

  countUsers(role: User['role']): number {
    return this.users()?.filter(user => user.role === role).length ?? 0;
  }

  get profileCompletion(): number {
    const profile = this.candidateProfile();
    if (!profile) return 0;
    const completedSections = [
      Boolean(profile.telephone?.trim()),
      Boolean(profile.localisation?.trim()),
      (profile.competencesValidees?.length ?? 0) > 0,
      (profile.experiences?.length ?? 0) > 0,
      (profile.formations?.length ?? 0) > 0,
    ].filter(Boolean).length;
    return completedSections * 20;
  }

  get profileIsComplete(): boolean {
    return this.profileCompletion === 100;
  }

  get hasValidatedSkills(): boolean {
    return (this.candidateProfile()?.competencesValidees?.length ?? 0) > 0;
  }

  goToCv(): void {
    void this.router.navigate(['/mon-cv']);
  }

  onCandidateCvPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.candidateCvUploading()) return;

    if (file.type !== 'application/pdf') {
      this.candidateCvError.set('Le CV doit être un fichier PDF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.candidateCvError.set('Le fichier dépasse 5 Mo.');
      return;
    }

    this.candidateCvError.set(null);
    this.candidateCvUploading.set(true);
    this.candidateCvProgress.set(0);
    this.cvService.upload(file).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: event => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.candidateCvProgress.set(Math.round((100 * event.loaded) / event.total));
        } else if (event.type === HttpEventType.Response) {
          if (!event.body) {
            this.candidateCvError.set('Le service CV n’a pas confirmé le dépôt. Réessayez.');
          } else {
            this.candidateCv.set(event.body);
            this.candidateCvProgress.set(100);
          }
          this.candidateCvUploading.set(false);
        }
      },
      error: (error: HttpErrorResponse) => {
        this.candidateCvError.set(this.cvErrorMessage(error, 'Le dépôt du CV a échoué. Réessayez.'));
        this.candidateCvUploading.set(false);
      },
    });
  }

  private animateCandidateStats(profile: Profil): void {
    const targets = [
      this.profileCompletion,
      profile.competencesValidees?.length ?? 0,
      profile.experiences?.length ?? 0,
      profile.formations?.length ?? 0,
    ];
    const setters = [
      this.completionCount,
      this.skillCount,
      this.experienceCount,
      this.educationCount,
    ];

    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((value, index) => setters[index].set(value));
      return;
    }

    const start = performance.now();
    const animate = (now: number): void => {
      const progress = Math.min((now - start) / 600, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      targets.forEach((target, index) => setters[index].set(Math.round(target * eased)));
      if (progress < 1) {
        this.countAnimationFrame = requestAnimationFrame(animate);
      } else {
        this.countAnimationFrame = null;
      }
    };

    this.countAnimationFrame = requestAnimationFrame(animate);
  }

  private cvErrorMessage(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 0) return 'Impossible de joindre le service CV (port 8082).';
    if (error.status === 401) return 'Votre session a expiré. Reconnectez-vous.';
    return error.error?.message ?? fallback;
  }
}