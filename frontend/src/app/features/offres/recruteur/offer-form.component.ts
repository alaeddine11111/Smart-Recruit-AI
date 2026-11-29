import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { OffreService } from '../../../core/offre.service';
import { CONTRACT_TYPES, ContractType, OFFER_STATUSES, OfferStatus, OffreRequest } from '../../../core/offers.models';
import { SrSelectComponent, SrSelectOption } from '../../../shared/ui/select/select.component';

@Component({
  selector: 'app-offer-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, SrSelectComponent],
  template: `
  <section class="offer-form-page max-w-3xl mx-auto p-6">
    <h1 class="font-semibold mb-6">{{ id ? 'Modifier une offre' : 'Publier une offre' }}</h1>

    <form [formGroup]="form" (ngSubmit)="submit()" class="offer-form grid gap-4">
      <label class="grid gap-1">Intitulé du poste *
        <input formControlName="titre" class="border rounded px-3 py-2" />
        @if (form.controls.titre.touched && form.controls.titre.invalid) { <span class="text-danger text-sm">Title is required.</span> }
      </label>
      <label class="grid gap-1">Description *
        <textarea formControlName="description" rows="8" class="border rounded px-3 py-2"></textarea>
      </label>
      <div class="grid sm:grid-cols-2 gap-4">
        <label class="grid gap-1">Localisation *<input formControlName="localisation" placeholder="Tunis, Bizerte, télétravail…" class="border rounded px-3 py-2" /></label>
        <sr-select
          formControlName="typeContrat"
          label="Type de contrat *"
          [options]="contractOptions"
          [required]="true"
        ></sr-select>
        <label class="grid gap-1">Salaire minimum<input type="number" formControlName="salaireMin" class="border rounded px-3 py-2" /></label>
        <label class="grid gap-1">Salaire maximum<input type="number" formControlName="salaireMax" class="border rounded px-3 py-2" /></label>
      </div>
      <label class="grid gap-1">Compétences requises * (séparées par des virgules)
        <div class="skill-preview" aria-hidden="true">
          @for (skill of form.controls.competencesText.value.split(','); track $index) {
            @if (skill.trim()) { <span>{{ skill.trim() }}</span> }
          }
        </div>
        <input formControlName="competencesText" placeholder="java, spring boot, mongodb" class="skills-input border rounded px-3 py-2" />
      </label>
      <sr-select
        class="status-select"
        formControlName="statut"
        label="Statut"
        [options]="statusOptions"
        [required]="true"
      ></sr-select>

      @if (error()) { <p class="text-danger">{{ error() }}</p> }
      <div class="flex gap-3">
        <button type="submit" [disabled]="form.invalid || saving()" class="bg-primary hover:bg-primary-hover text-white rounded px-4 py-2 disabled:opacity-50">
          {{ id ? 'Enregistrer les modifications' : 'Créer l’offre' }}
        </button>
        <a routerLink="/recruteur/offres" class="px-4 py-2">Annuler</a>
      </div>
    </form>
  </section>`,
  styles: [`
    :host { display: block; }
    .offer-form-page { max-width: 56rem; margin: 0 auto; padding: 1.5rem; }
    .offer-form-page h1 { margin: 0 0 1.25rem; }
    .offer-form {
      display: grid;
      gap: 20px;
      padding: 28px;
      border: 1px solid var(--color-border);
      border-radius: 20px;
      background: var(--color-white);
      box-shadow: 0 8px 32px rgba(22, 88, 35, .06);
    }
    .offer-form label { display: grid; gap: 8px; color: var(--color-ink); font-size: 14px; font-weight: 600; }
    .offer-form input,
    .offer-form textarea {
      min-height: 46px;
      padding: 11px 14px;
      border: 1px solid var(--color-border);
      border-radius: 12px;
      background: var(--color-background);
      color: var(--color-ink);
      font: 400 16px/24px var(--font-sans);
      transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;
    }
    .offer-form textarea { min-height: 180px; resize: vertical; }
    .offer-form input:focus,
    .offer-form textarea:focus { border-color: var(--color-primary); outline: none; background: var(--color-white); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 14%, transparent); }
    .skill-preview { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill-preview span { padding: .3rem .7rem; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-surface); color: var(--color-primary); font-size: .82rem; font-weight: 500; }
    .skills-input { border-radius: 14px !important; background: var(--color-surface) !important; }
    .status-select { width: min(100%, 16rem); }
    .offer-form button[type="submit"] { min-height: 46px; padding: .65rem 1.25rem; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-white); font: inherit; font-weight: 600; cursor: pointer; }
    .offer-form button[type="submit"]:hover:not(:disabled) { background: var(--color-primary-hover); }
    .offer-form button[type="submit"]:disabled { cursor: not-allowed; opacity: .55; }
    .offer-form a { display: inline-flex; min-height: 46px; align-items: center; padding: .65rem 1rem; color: var(--color-muted); font-weight: 600; text-decoration: none; }
    .offer-form a:hover { color: var(--color-primary); }
    @media (max-width: 640px) {
      .offer-form-page { padding: 1rem; }
      .offer-form { padding: 18px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .offer-form input,
      .offer-form textarea { transition: none; }
    }
  `]
})
export class OfferFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(OffreService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  id = this.route.snapshot.paramMap.get('id');
  readonly contractOptions: SrSelectOption[] = CONTRACT_TYPES.map(type => ({
    label: this.contractLabel(type),
    value: type,
  }));
  readonly statusOptions: SrSelectOption[] = OFFER_STATUSES.map(status => ({
    label: this.statusLabel(status),
    value: status,
  }));
  saving = signal(false);
  error = signal('');

  statusLabel(status: OfferStatus): string {
    if (status === 'PUBLISHED') return 'Publiée';
    if (status === 'CLOSED') return 'Clôturée';
    return 'Brouillon';
  }

  contractLabel(type: string): string {
    const labels: Record<string, string> = { CDI: 'CDI', CDD: 'CDD', STAGE: 'Stage', FREELANCE: 'Indépendant', ALTERNANCE: 'Alternance' };
    return labels[type] ?? type;
  }

  form = this.fb.nonNullable.group({
    titre: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', Validators.required],
    localisation: ['', Validators.required],
    typeContrat: ['CDI' as ContractType, Validators.required],
    salaireMin: [null as number | null],
    salaireMax: [null as number | null],
    competencesText: ['', Validators.required],
    statut: ['DRAFT' as OfferStatus, Validators.required]
  });

  ngOnInit() {
    if (this.id) {
      this.svc.getMine(this.id).subscribe(o =>
        this.form.patchValue({ ...o, competencesText: o.competences.join(', ') }));
    }
  }

  submit() {
    if (this.form.invalid) return;
    const { competencesText, ...v } = this.form.getRawValue();
    const body: OffreRequest = {
      ...v,
      devise: 'TND',
      competences: competencesText.split(',').map(s => s.trim()).filter(Boolean)
    };
    this.saving.set(true);
    const call = this.id ? this.svc.update(this.id, body) : this.svc.create(body);
    call.subscribe({
      next: () => this.router.navigate(['/recruteur/offres']),
      error: (e: HttpErrorResponse) => {
        this.saving.set(false);
        this.error.set(e.error?.detail ?? 'Impossible d’enregistrer l’offre.');
      }
    });
  }
}
