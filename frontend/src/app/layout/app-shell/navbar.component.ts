import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { NAV_CONFIG, NavLinkConfig } from './nav.config';

@Component({
  selector: 'sr-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="navbar" [class.navbar--scrolled]="scrolled()">
      <div class="navbar__inner">
        <a class="navbar__logo" routerLink="/tableau-de-bord" (click)="closeMenu()">
          <img src="assets/logo-colored.svg.svg" [alt]="config.logoText">
        </a>

        <div id="navbar-panel" class="navbar__panel" [class.navbar__panel--open]="menuOpen()">
          <nav class="navbar__links" aria-label="Navigation principale">
            @for (link of links; track link.path) {
              <a [routerLink]="link.path" [class.active]="isActive(link)"
                 [attr.aria-current]="isActive(link) ? 'page' : null" (click)="closeMenu()">
                {{ link.label }}
              </a>
            }
          </nav>

          <div class="navbar__actions">
            <a class="navbar__icon-button" [routerLink]="profilePath"
               [attr.aria-label]="config.profileLabel" [title]="config.profileTitle"
               (click)="closeMenu()">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"
                   stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="8" r="3.5"></circle>
                <path d="M5 20a7 7 0 0 1 14 0"></path>
              </svg>
            </a>
            <button class="navbar__icon-button" type="button" (click)="auth.logout()"
                    [attr.aria-label]="config.logOutLabel" [title]="config.logOutTitle">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"
                   stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 17l5-5-5-5"></path>
                <path d="M15 12H3"></path>
                <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"></path>
              </svg>
            </button>
          </div>
        </div>

        <button class="navbar__toggle" type="button" [attr.aria-expanded]="menuOpen()"
                [attr.aria-label]="menuOpen() ? config.closeMenuLabel : config.openMenuLabel"
                aria-controls="navbar-panel" (click)="toggleMenu()">
          @if (menuOpen()) {
            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M5 5l14 14M19 5L5 19"></path>
            </svg>
          } @else {
            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none"
                 stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M3 6h18M3 12h18M3 18h18"></path>
            </svg>
          }
        </button>
      </div>
    </header>
  `,
  styles: [`
    :host {
      display: block;
      position: sticky;
      top: 0;
      z-index: 20;
    }

    .navbar {
      position: relative;
      height: 72px;
      background: var(--color-background);
      transition: box-shadow 200ms ease;
    }

    .navbar--scrolled {
      box-shadow: 0 4px 20px rgba(0, 0, 0, .12);
    }

    .navbar__inner {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 24px;
      width: min(100% - 48px, 1200px);
      height: 100%;
      margin: 0 auto;
    }

    .navbar__logo {
      display: inline-flex;
      width: fit-content;
      align-items: center;
    }

    .navbar__logo img {
      display: block;
      width: auto;
      height: 36px;
      max-width: 220px;
    }

    .navbar__panel {
      display: contents;
    }

    .navbar__links {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 32px;
    }

    .navbar__links a {
      position: relative;
      padding: 6px 0;
      color: color-mix(in srgb, var(--color-primary) 80%, transparent);
      font-family: var(--font-sans);
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      text-decoration: none;
      transition: color 200ms ease;
      white-space: nowrap;
    }

    .navbar__links a::after {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      width: 0;
      height: 2px;
      background: var(--color-accent);
      content: '';
      transition: width 200ms ease;
    }

    .navbar__links a:hover,
    .navbar__links a.active {
      color: var(--color-primary);
    }

    .navbar__links a:hover::after,
    .navbar__links a.active::after {
      width: 100%;
    }

    .navbar__actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
    }

    .navbar__icon-button,
    .navbar__toggle {
      display: inline-grid;
      width: 40px;
      height: 40px;
      flex: 0 0 40px;
      place-items: center;
      padding: 0;
      border: 1px solid color-mix(in srgb, var(--color-primary) 35%, transparent);
      border-radius: 50%;
      background: transparent;
      color: var(--color-primary);
      cursor: pointer;
      text-decoration: none;
      transition: background-color 200ms ease, border-color 200ms ease;
    }

    .navbar__icon-button:hover,
    .navbar__toggle:hover {
      border-color: var(--color-primary);
      background: var(--color-surface);
    }

    .navbar__toggle {
      display: none;
    }

    :host a:focus-visible,
    :host button:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: 2px;
    }

    @media (max-width: 767px) {
      .navbar__inner {
        grid-template-columns: 1fr auto;
        width: min(100% - 32px, 1200px);
      }

      .navbar__panel {
        position: absolute;
        top: 100%;
        right: 0;
        left: 0;
        display: grid;
        gap: 16px;
        padding: 8px 16px 20px;
        border-bottom: 1px solid var(--color-border);
        background: var(--color-background);
        opacity: 0;
        pointer-events: none;
        transform: translateY(-10px);
        transition: opacity 200ms ease, transform 200ms ease, visibility 200ms ease;
        visibility: hidden;
      }

      .navbar__panel--open {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0);
        visibility: visible;
      }

      .navbar__links {
        display: grid;
        gap: 0;
      }

      .navbar__links a {
        display: flex;
        min-height: 48px;
        align-items: center;
        padding: 0 8px;
      }

      .navbar__links a::after {
        right: auto;
        bottom: 4px;
        left: 8px;
        width: 0;
      }

      .navbar__links a:hover::after,
      .navbar__links a.active::after {
        width: 32px;
      }

      .navbar__actions {
        justify-content: flex-start;
        padding: 4px 8px 0;
      }

      .navbar__toggle {
        display: inline-grid;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .navbar,
      .navbar__links a,
      .navbar__links a::after,
      .navbar__icon-button,
      .navbar__toggle,
      .navbar__panel {
        transition: none;
      }
    }
  `],
})
export class SrNavbarComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly config = NAV_CONFIG;
  readonly menuOpen = signal(false);
  readonly scrolled = signal(false);

  get links(): readonly NavLinkConfig[] {
    const role = this.auth.user()?.role;
    return role ? NAV_CONFIG.links[role] : [];
  }

  get profilePath(): string {
    const role = this.auth.user()?.role;
    return role ? NAV_CONFIG.profilePaths[role] : '/tableau-de-bord';
  }

  isActive(link: NavLinkConfig): boolean {
    const currentPath = this.router.url.split('?')[0];
    return [link.path, ...(link.activePaths ?? [])]
      .some(path => currentPath === path || currentPath.startsWith(`${path}/`));
  }

  toggleMenu(): void {
    this.menuOpen.update(open => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  @HostListener('window:scroll')
  updateScrollState(): void {
    this.scrolled.set(window.scrollY > 8);
  }

  @HostListener('document:keydown.escape')
  closeMenuOnEscape(): void {
    this.closeMenu();
  }
}
