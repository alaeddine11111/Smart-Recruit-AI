import { Component, inject } from '@angular/core';
import { SrBadgeComponent, SrBadgeVariant } from '../../shared/ui/badge/badge.component';
import { SrButtonComponent, SrButtonVariant } from '../../shared/ui/button/button.component';
import { SrCardComponent } from '../../shared/ui/card/card.component';
import { SrChipComponent, SrChipVariant } from '../../shared/ui/chip/chip.component';
import { SrEmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { SrInputComponent } from '../../shared/ui/input/input.component';
import { SrMatchScoreComponent } from '../../shared/ui/match-score/match-score.component';
import { SrModalComponent } from '../../shared/ui/modal/modal.component';
import { SrPageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { SrPaginationComponent } from '../../shared/ui/pagination/pagination.component';
import { SrSelectComponent } from '../../shared/ui/select/select.component';
import { SrSkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { SrStatCardComponent } from '../../shared/ui/stat-card/stat-card.component';
import { SrTabsComponent, SrTab } from '../../shared/ui/tabs/tabs.component';
import { SrTextareaComponent } from '../../shared/ui/textarea/textarea.component';
import { SrToastComponent } from '../../shared/ui/toast/toast.component';
import { ToastService } from '../../shared/ui/toast/toast.service';

@Component({
  selector: 'app-design-system-page',
  standalone: true,
  imports: [
    SrBadgeComponent,
    SrButtonComponent,
    SrCardComponent,
    SrChipComponent,
    SrEmptyStateComponent,
    SrInputComponent,
    SrMatchScoreComponent,
    SrModalComponent,
    SrPageHeaderComponent,
    SrPaginationComponent,
    SrSelectComponent,
    SrSkeletonComponent,
    SrStatCardComponent,
    SrTabsComponent,
    SrTextareaComponent,
    SrToastComponent,
  ],
  template: `
    <main class="showcase">
      <sr-page-header title="Système de design" subtitle="Composants réutilisables et états interactifs">
        <sr-button sr-page-actions variant="primary" (clicked)="modalOpen = true">Ouvrir la fenêtre</sr-button>
      </sr-page-header>

      <sr-tabs [tabs]="tabs" ariaLabel="Sections du système de design"></sr-tabs>

      <section>
        <h2>Boutons</h2>
        <sr-card>
          <div class="row">
            @for (variant of buttonVariants; track variant) {
              <sr-button [variant]="variant">{{ buttonLabel(variant) }}</sr-button>
            }
          </div>
          <div class="row">
            <sr-button variant="outline">Secondaire</sr-button>
            <sr-button [disabled]="true">Désactivé</sr-button>
            <sr-button [loading]="true">Chargement…</sr-button>
          </div>
          <div class="row">
            <sr-button size="sm">Petit</sr-button>
            <sr-button size="md">Moyen</sr-button>
            <sr-button size="lg">Grand</sr-button>
          </div>
        </sr-card>
      </section>

      <section>
        <h2>Champs de formulaire</h2>
        <sr-card>
          <div class="grid">
            <sr-input label="Nom" hint="Le texte d’aide s’affiche sous le champ." placeholder="Saisissez du texte"></sr-input>
            <sr-input label="E-mail avec erreur" value="adresse-invalide" error="Saisissez une adresse e-mail valide."></sr-input>
            <sr-input label="Champ désactivé" value="Indisponible" [disabled]="true"></sr-input>
            <sr-select label="Choisir une option" [options]="selectOptions" placeholder="Sélectionner"></sr-select>
            <sr-select label="Liste avec erreur" [options]="selectOptions" error="Choisissez une option."></sr-select>
            <sr-select label="Liste désactivée" [options]="selectOptions" value="recruiter" [disabled]="true"></sr-select>
            <sr-textarea label="Message" hint="Vous pouvez redimensionner ce champ." placeholder="Écrivez votre message"></sr-textarea>
            <sr-textarea label="Zone de texte avec erreur" error="Un message est obligatoire." [rows]="2"></sr-textarea>
            <sr-textarea label="Zone de texte désactivée" value="Indisponible" [disabled]="true" [rows]="2"></sr-textarea>
          </div>
        </sr-card>
      </section>

      <section>
        <h2>Surfaces des cartes</h2>
        <div class="grid">
          <sr-card>
            <h3>Carte en verre</h3>
            <p>Surface translucide avec flou d’arrière-plan.</p>
          </sr-card>
          <sr-card variant="solid">
            <h3>Carte pleine</h3>
            <p>Surface opaque pour les tableaux et les données denses.</p>
          </sr-card>
        </div>
      </section>

      <section>
        <h2>Badges, étiquettes et scores de correspondance</h2>
        <div class="grid">
          <sr-card>
            <h3>États des badges</h3>
            <div class="row">
              @for (variant of badgeVariants; track variant) {
                <sr-badge [variant]="variant">{{ badgeLabel(variant) }}</sr-badge>
              }
            </div>
          </sr-card>
          <sr-card>
            <h3>Variantes d’étiquettes</h3>
            <div class="row">
              @for (variant of chipVariants; track variant) {
                <sr-chip [variant]="variant">{{ chipLabel(variant) }}</sr-chip>
              }
              @for (chip of removableChips; track chip) {
                <sr-chip [label]="chip" [removable]="true" (removed)="removeChip(chip)"></sr-chip>
              }
            </div>
          </sr-card>
          <sr-card>
            <h3>Niveaux de correspondance</h3>
            <div class="row">
              <sr-match-score [score]="88"></sr-match-score>
              <sr-match-score [score]="62"></sr-match-score>
              <sr-match-score [score]="34"></sr-match-score>
            </div>
          </sr-card>
        </div>
      </section>

      <section>
        <h2>Retour et affichage des données</h2>
        <div class="grid">
          <sr-card>
            <h3>État vide</h3>
            <sr-empty-state icon="Candidatures" message="Aucune candidature pour le moment." actionLabel="Afficher une notification" (action)="showToast('info')"></sr-empty-state>
          </sr-card>
          <sr-card>
            <h3>Chargement</h3>
            <sr-skeleton [lines]="3"></sr-skeleton>
          </sr-card>
          <sr-card>
            <h3>Statistiques</h3>
            <div class="row">
              <sr-stat-card [value]="24" label="Candidatures"></sr-stat-card>
              <sr-stat-card value="76%" label="Correspondance du profil"></sr-stat-card>
            </div>
          </sr-card>
          <sr-card>
            <h3>Pagination</h3>
            <sr-pagination [currentPage]="page" [totalPages]="5" (pageChange)="page = $event"></sr-pagination>
          </sr-card>
        </div>
      </section>

      <section>
        <h2>Fenêtres et notifications</h2>
        <sr-card>
          <div class="row">
            <sr-button variant="primary" (clicked)="modalOpen = true">Ouvrir la fenêtre</sr-button>
            <sr-button variant="outline" (clicked)="showToast('success')">Notification de succès</sr-button>
            <sr-button variant="danger" (clicked)="showToast('error')">Notification d’erreur</sr-button>
            <sr-button variant="outline" (clicked)="showToast('info')">Notification d’information</sr-button>
          </div>
        </sr-card>
      </section>

      <sr-modal [open]="modalOpen" title="Exemple de fenêtre" (closed)="modalOpen = false">
        <div sr-modal-content>
          <p>Cliquez à l’extérieur ou appuyez sur Échap pour fermer cette fenêtre.</p>
        </div>
        <div sr-modal-footer>
          <sr-button variant="outline" (clicked)="modalOpen = false">Annuler</sr-button>
          <sr-button variant="primary" (clicked)="modalOpen = false">Confirmer</sr-button>
        </div>
      </sr-modal>
      <sr-toast></sr-toast>
    </main>
  `,
  styles: [`
    .showcase { display: grid; gap: 1.5rem; max-width: 72rem; margin: 0 auto; padding: 2rem; color: var(--color-ink); }
    section { display: grid; gap: .75rem; }
    h2, h3 { margin: 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: 1rem; }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; }
    .row + .row { margin-top: 1rem; }
    @media (max-width: 600px) { .showcase { padding: 1rem; } }
  `],
})
export class DesignSystemPage {
  private readonly toastService = inject(ToastService);

  readonly tabs: SrTab[] = [
    { label: 'Aperçu', link: '/design-system?section=overview' },
    { label: 'Composants', link: '/design-system?section=components' },
    { label: 'Retours', link: '/design-system?section=feedback' },
  ];
  readonly buttonVariants: SrButtonVariant[] = ['primary', 'outline', 'danger'];
  readonly badgeVariants: SrBadgeVariant[] = ['pending', 'accepted', 'rejected', 'redirected', 'published', 'closed', 'draft'];
  readonly chipVariants: SrChipVariant[] = ['neutral', 'match', 'missing'];
  readonly selectOptions = [
    { label: 'Candidat', value: 'candidate' },
    { label: 'Recruteur', value: 'recruiter' },
  ];

  modalOpen = false;
  page = 2;
  removableChips = ['Angular', 'TypeScript'];

  removeChip(chip: string): void {
    this.removableChips = this.removableChips.filter(item => item !== chip);
  }

  buttonLabel(variant: SrButtonVariant): string {
    const labels: Record<SrButtonVariant, string> = {
      primary: 'Principal', outline: 'Secondaire', danger: 'Danger',
    };
    return labels[variant];
  }

  badgeLabel(variant: SrBadgeVariant): string {
    const labels: Record<SrBadgeVariant, string> = {
      pending: 'En attente', accepted: 'Acceptée', rejected: 'Refusée', redirected: 'Redirigée',
      published: 'Publiée', closed: 'Clôturée', draft: 'Brouillon',
    };
    return labels[variant];
  }

  chipLabel(variant: SrChipVariant): string {
    const labels: Record<SrChipVariant, string> = { neutral: 'Neutre', match: 'Correspondance', missing: 'À acquérir' };
    return labels[variant];
  }

  showToast(variant: 'success' | 'error' | 'info'): void {
    const messages = { success: 'Notification de succès', error: 'Notification d’erreur', info: 'Notification d’information' };
    const message = messages[variant];
    this.toastService[variant](message);
  }
}
