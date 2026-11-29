import { Component } from '@angular/core';
import { SrPageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { SrTabsComponent, SrTab } from '../../shared/ui/tabs/tabs.component';

@Component({
  selector: 'app-offers-hub',
  standalone: true,
  imports: [SrPageHeaderComponent, SrTabsComponent],
  template: `
    <section class="offers-hub" aria-label="Navigation des offres">
      <sr-page-header title="Opportunités" subtitle="Trouvez le poste qui vous correspond."></sr-page-header>
      <sr-tabs [tabs]="tabs" ariaLabel="Offres"></sr-tabs>
    </section>
  `,
  styles: [`
    .offers-hub { display: grid; gap: .85rem; margin-bottom: 1.5rem; color: var(--color-ink); }
  `],
})
export class OffersHubComponent {
  readonly tabs: SrTab[] = [
    { label: 'Pour vous', link: '/recommandations' },
    { label: 'Toutes les offres', link: '/offres' },
    { label: 'Sites externes', link: '/offres/externes' },
  ];
}
