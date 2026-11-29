import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { SrCardComponent } from '../../shared/ui/card/card.component';
import { SrPageHeaderComponent } from '../../shared/ui/page-header/page-header.component';

@Component({
  selector: 'app-account-profile-page',
  standalone: true,
  imports: [DatePipe, RouterLink, SrCardComponent, SrPageHeaderComponent],
  template: `
    <main class="account-page">
      <sr-page-header
        title="Mon compte"
        subtitle="Les informations de votre compte SmartRecruit AI."
      ></sr-page-header>

      @if (user(); as account) {
        <div class="account-grid">
          <sr-card>
            <section aria-labelledby="account-details-title">
              <header class="account-identity">
                <div class="avatar" aria-hidden="true">{{ initials }}</div>
                <div>
                  <h2>{{ account.nom }}</h2>
                  <span class="role-badge">{{ roleLabel }}</span>
                </div>
              </header>

              <h3 class="section-title" id="account-details-title">Informations du compte</h3>
              <dl class="account-details">
                <div>
                  <dt>Nom complet</dt>
                  <dd>{{ account.nom }}</dd>
                </div>
                <div>
                  <dt>Adresse e-mail</dt>
                  <dd>{{ account.email }}</dd>
                </div>
                <div>
                  <dt>Type de compte</dt>
                  <dd>{{ roleLabel }}</dd>
                </div>
                <div>
                  <dt>Membre depuis</dt>
                  <dd>{{ account.dateCreation | date:'dd/MM/yyyy' }}</dd>
                </div>
              </dl>
            </section>
          </sr-card>

          <sr-card variant="solid">
            <section aria-labelledby="other-profile-title">
              <h2 class="section-title" id="other-profile-title">Vos autres espaces</h2>
              @if (account.role === 'CANDIDAT') {
                <p>Votre profil candidat contient votre CV, vos compétences et votre expérience.</p>
                <a routerLink="/mon-cv" class="profile-link sr-btn sr-btn--primary">Consulter mon profil candidat</a>
              } @else if (account.role === 'RECRUTEUR') {
                <p>Le profil de votre entreprise est distinct des informations de votre compte.</p>
                <a routerLink="/recruteur/entreprise" class="profile-link sr-btn sr-btn--primary">Gérer le profil de l’entreprise</a>
              } @else {
                <p>Votre compte administrateur donne accès à l’espace de gestion de la plateforme.</p>
                <a routerLink="/tableau-de-bord" class="profile-link sr-btn sr-btn--primary">Ouvrir le tableau de bord</a>
              }
            </section>
          </sr-card>
        </div>
      }
    </main>
  `,
  styles: [`
    :host { display: block; }
    .account-page { display: grid; gap: 1.5rem; max-width: 72rem; margin: 0 auto; padding: 2rem; }
    .account-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(16rem, .8fr); gap: 1.5rem; }
    .account-identity { display: flex; align-items: center; gap: 1rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--color-border); }
    .avatar { display: grid; width: 3.5rem; height: 3.5rem; flex: 0 0 3.5rem; place-items: center; border-radius: 50%; background: var(--color-surface); color: var(--color-primary); font-size: 1.15rem; font-weight: 600; }
    .account-identity h2 { margin: 0 0 .4rem; color: var(--color-ink); font-family: var(--font-display); font-size: 1.4rem; }
    .role-badge { display: inline-flex; padding: .25rem .7rem; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-surface); color: var(--color-primary); font-size: .82rem; font-weight: 600; }
    .section-title { margin: 1.5rem 0 1rem; padding-left: .75rem; border-left: 2px solid var(--color-accent); color: var(--color-ink); font-family: var(--font-sans); font-size: .9rem; font-weight: 600; line-height: 1.25rem; }
    .account-details { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; margin: 0; }
    .account-details div { min-width: 0; }
    dt { color: var(--color-muted); font-size: .875rem; }
    dd { margin: .25rem 0 0; overflow-wrap: anywhere; color: var(--color-ink); font-weight: 600; }
    .account-grid p { margin: 0 0 1rem; color: var(--color-muted); line-height: 1.5; }
    .profile-link { display: inline-flex; align-items: center; min-height: 2.75rem; padding: .5rem 1rem; border-radius: 999px; background: var(--color-primary); color: var(--color-white); font-weight: 600; text-decoration: none; }
    .profile-link:hover { background: var(--color-primary-hover); }
    .profile-link:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 3px; }
    @media (max-width: 700px) {
      .account-page { padding: 1rem; }
      .account-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 480px) { .account-details { grid-template-columns: 1fr; } }
  `],
})
export class AccountProfilePage {
  private readonly auth = inject(AuthService);
  readonly user = this.auth.user;

  get initials(): string {
    return (this.user()?.nom ?? '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  }

  get roleLabel(): string {
    const labels = { CANDIDAT: 'Candidat', RECRUTEUR: 'Recruteur', ADMIN: 'Administrateur' };
    const role = this.user()?.role;
    return role ? labels[role] : '';
  }
}
