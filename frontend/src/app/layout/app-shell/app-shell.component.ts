import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NAV_CONFIG } from './nav.config';
import { SrNavbarComponent } from './navbar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterLink, RouterOutlet, SrNavbarComponent],
  template: `
    <div class="app-shell">
      <sr-navbar></sr-navbar>
      <main class="app-shell__main"><router-outlet></router-outlet></main>
      <footer class="app-shell__footer">
        <div class="app-shell__footer-inner">
          <div class="app-shell__footer-brand">
            <img src="assets/logo-colored.svg.svg" [alt]="config.logoText">
            <p>{{ config.footerTagline }}</p>
            <small>La rencontre entre les talents et les bonnes opportunités.</small>
          </div>
          <nav class="app-shell__footer-links" aria-label="Liens utiles">
            <h2>Explorer</h2>
            <a routerLink="/offres">Toutes les offres</a>
            <a routerLink="/recommandations">Offres recommandées</a>
            <a routerLink="/preparation-entretien">Préparation aux entretiens</a>
          </nav>
          <div class="app-shell__footer-contact">
            <h2>Nous contacter</h2>
            <a href="mailto:contact@smartrecruitai.test">contact@smartrecruitai.test</a>
            <span>Tunis, Tunisie</span>
            <small>Coordonnées de démonstration</small>
          </div>
        </div>
        <div class="app-shell__footer-bottom"><small>{{ copyright }}</small><span>Conçu pour accompagner chaque parcours professionnel.</span></div>
      </footer>
    </div>
  `,
  styles: [`
    .app-shell { display: flex; min-height: 100vh; flex-direction: column; }
    .app-shell__main { position: relative; width: min(100%, 1200px); flex: 1; margin: 0 auto; padding: 24px; }
    .app-shell__footer {
      position: relative;
      border-top: 1px solid var(--color-border);
      background: var(--color-surface);
      color: var(--color-muted);
    }
    .app-shell__footer-inner {
      display: grid;
      grid-template-columns: 1.4fr 1fr 1fr;
      gap: 4rem;
      width: min(100%, 1200px);
      margin: 0 auto;
      padding: 3.25rem 24px;
    }
    .app-shell__footer-brand img { display: block; width: min(100%, 220px); height: 54px; object-fit: contain; object-position: left center; }
    .app-shell__footer-brand p { margin: .6rem 0 .4rem; color: var(--color-primary); font-weight: 600; }
    .app-shell__footer-brand small, .app-shell__footer-contact small { color: var(--color-muted); }
    .app-shell__footer h2 { margin: 0 0 1rem; color: var(--color-ink); font-family: var(--font-sans); font-size: 14px; font-weight: 600; line-height: 20px; }
    .app-shell__footer-links, .app-shell__footer-contact { display: flex; align-items: flex-start; flex-direction: column; gap: .7rem; }
    .app-shell__footer a { color: var(--color-muted); text-decoration: none; }
    .app-shell__footer a:hover { color: var(--color-primary); text-decoration: underline; }
    .app-shell__footer-bottom {
      display: flex;
      width: min(100%, 1200px);
      justify-content: space-between;
      gap: 1rem;
      margin: 0 auto;
      padding: 1rem 24px;
      border-top: 1px solid var(--color-border);
      font-size: .82rem;
    }
    @media (max-width: 600px) {
      .app-shell__main { padding: 1rem; }
      .app-shell__footer-inner { grid-template-columns: 1fr; gap: 2rem; padding: 2rem 1rem; }
      .app-shell__footer-brand img { width: 200px; }
      .app-shell__footer-bottom { flex-direction: column; align-items: center; padding: 1rem; text-align: center; }
    }
  `],
})
export class AppShellComponent {
  readonly config = NAV_CONFIG;
  readonly copyright = NAV_CONFIG.copyright.replace('{year}', String(new Date().getFullYear()));
}
