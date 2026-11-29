import { Role } from '../../core/models';

export interface NavLinkConfig {
  label: string;
  path: string;
  activePaths?: string[];
}

export const NAV_CONFIG = {
  logoText: 'SmartRecruit AI',
  guestLabel: 'Invité',
  profileLabel: 'Mon compte',
  profileTitle: 'Mon compte',
  logOutLabel: 'Se déconnecter',
  logOutTitle: 'Se déconnecter',
  openMenuLabel: 'Ouvrir le menu de navigation',
  closeMenuLabel: 'Fermer le menu de navigation',
  footerTagline: 'Trouver · Correspondre · Évoluer',
  copyright: '© {year} SmartRecruit AI. Tous droits réservés.',
  profilePaths: {
    CANDIDAT: '/mon-profil',
    RECRUTEUR: '/mon-profil',
    ADMIN: '/mon-profil',
  } satisfies Record<Role, string>,
  links: {
    CANDIDAT: [
      { label: 'Tableau de bord', path: '/tableau-de-bord' },
      { label: 'Offres', path: '/offres', activePaths: ['/recommandations'] },
      { label: 'Candidatures', path: '/mes-candidatures' },
      { label: 'Entretiens', path: '/preparation-entretien' },
      { label: 'Mon CV', path: '/mon-cv' },
    ],
    RECRUTEUR: [
      { label: 'Tableau de bord', path: '/tableau-de-bord' },
      { label: 'Mes offres', path: '/recruteur/offres' },
      { label: 'Candidatures', path: '/recruteur/candidatures' },
      { label: 'Entreprise', path: '/recruteur/entreprise' },
    ],
    ADMIN: [
      { label: 'Tableau de bord', path: '/tableau-de-bord' },
      { label: 'Demandes recruteur', path: '/admin/demandes' },
    ],
  } satisfies Record<Role, NavLinkConfig[]>,
} as const;
