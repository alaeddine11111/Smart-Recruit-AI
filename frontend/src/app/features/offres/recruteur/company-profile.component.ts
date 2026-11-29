import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { EntrepriseService } from '../../../core/entreprise.service';

@Component({
  selector: 'app-company-profile',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
  <section class="company-profile max-w-3xl mx-auto p-6">
    <h1 class="font-semibold mb-1">Profil de l’entreprise</h1>
    <p class="text-muted mb-6">
      {{ exists() ? 'Les candidats verront ces informations sur vos offres.' : 'Créez le profil de votre entreprise pour commencer à publier des offres.' }}
    </p>

    <form [formGroup]="form" (ngSubmit)="save()" class="grid gap-4">
      <label class="grid gap-1">Nom de l’entreprise *
        <input formControlName="nom" class="border rounded px-3 py-2" />
        @if (form.controls.nom.touched && form.controls.nom.invalid) { <span class="text-danger text-sm">Le nom est obligatoire.</span> }
      </label>
      <label class="grid gap-1">Description
        <textarea formControlName="description" rows="4" class="border rounded px-3 py-2"></textarea>
      </label>
      <div class="grid sm:grid-cols-2 gap-4">
        <label class="grid gap-1">Secteur <input formControlName="secteur" class="border rounded px-3 py-2" /></label>
        <label class="grid gap-1">Ville <input formControlName="ville" class="border rounded px-3 py-2" /></label>
        <label class="grid gap-1">Site web <input formControlName="siteWeb" class="border rounded px-3 py-2" /></label>
        <label class="grid gap-1">E-mail de contact <input formControlName="emailContact" type="email" class="border rounded px-3 py-2" /></label>
        <label class="grid gap-1">Téléphone <input formControlName="telephone" class="border rounded px-3 py-2" /></label>
        <label class="grid gap-1">URL du logo <input formControlName="logoUrl" class="border rounded px-3 py-2" /></label>
      </div>
      <label class="grid gap-1">Adresse <input formControlName="adresse" class="border rounded px-3 py-2" /></label>

      <div class="flex items-center gap-3">
        <button type="submit" [disabled]="form.invalid || saving()" class="bg-primary hover:bg-primary-hover text-white rounded px-4 py-2 disabled:opacity-50">
          {{ saving() ? 'Enregistrement…' : 'Enregistrer le profil' }}
        </button>
        @if (message()) { <span class="text-sm" [class.text-primary]="!isError()" [class.text-danger]="isError()">{{ message() }}</span> }
      </div>
    </form>
  </section>`,
  styles: [`
    :host { display: block; }
    .company-profile { max-width: 56rem; margin: 0 auto; padding: 1.5rem; }
    .company-profile > h1 { margin: 0; color: var(--color-ink); }
    .company-profile > p { margin: .5rem 0 1.5rem; color: var(--color-muted); }
    .company-profile form {
      display: grid;
      gap: 20px;
      padding: 28px;
      border: 1px solid var(--color-border);
      border-radius: 20px;
      background: var(--color-white);
      box-shadow: 0 8px 32px rgba(22, 88, 35, .06);
    }
    .company-profile label { display: grid; gap: 8px; color: var(--color-ink); font-size: 14px; font-weight: 600; }
    .company-profile input,
    .company-profile textarea {
      width: 100%;
      min-height: 46px;
      padding: 11px 14px;
      border: 1px solid var(--color-border);
      border-radius: 12px;
      background: var(--color-background);
      color: var(--color-ink);
      font: 400 16px/24px var(--font-sans);
      transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;
    }
    .company-profile textarea { min-height: 120px; resize: vertical; }
    .company-profile input:focus,
    .company-profile textarea:focus { border-color: var(--color-primary); outline: none; background: var(--color-white); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 14%, transparent); }
    .company-profile form > div.flex { padding-top: 4px; }
    .company-profile button[type="submit"] { min-height: 46px; padding: .65rem 1.25rem; border: 0; border-radius: 999px; background: var(--color-primary); color: var(--color-white); font: inherit; font-weight: 600; cursor: pointer; }
    .company-profile button[type="submit"]:hover:not(:disabled) { background: var(--color-primary-hover); }
    .company-profile button[type="submit"]:disabled { cursor: not-allowed; opacity: .55; }
    @media (max-width: 640px) {
      .company-profile { padding: 1rem; }
      .company-profile form { padding: 18px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .company-profile input,
      .company-profile textarea { transition: none; }
    }
  `]
})
export class CompanyProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(EntrepriseService);

  exists = signal(false);
  saving = signal(false);
  message = signal('');
  isError = signal(false);

  form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(120)]],
    description: [''], secteur: [''], ville: [''], siteWeb: [''],
    emailContact: ['', Validators.email], telephone: [''], logoUrl: [''], adresse: ['']
  });

  ngOnInit() {
    this.svc.getMine().subscribe({
      next: e => { this.exists.set(true); this.form.patchValue(e); },
      error: (err: HttpErrorResponse) => { if (err.status !== 404) this.fail('Impossible de charger le profil de l’entreprise.'); }
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.svc.saveMine(this.form.getRawValue()).subscribe({
      next: () => { this.exists.set(true); this.saving.set(false); this.ok(); },
      error: () => { this.saving.set(false); this.fail('Enregistrement impossible. Vérifiez les champs et réessayez.'); }
    });
  }
  private ok() { this.isError.set(false); this.message.set('Profil de l’entreprise enregistré.'); }
  private fail(m: string) { this.isError.set(true); this.message.set(m); }
}
