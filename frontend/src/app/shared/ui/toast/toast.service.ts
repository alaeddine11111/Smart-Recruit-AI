import { Injectable, signal } from '@angular/core';

export type SrToastVariant = 'success' | 'error' | 'info';

export interface SrToast {
  id: number;
  message: string;
  variant: SrToastVariant;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly items = signal<SrToast[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 0;

  readonly toasts = this.items.asReadonly();

  success(message: string, duration = 3500): number { return this.show(message, 'success', duration); }
  error(message: string, duration = 4500): number { return this.show(message, 'error', duration); }
  info(message: string, duration = 3500): number { return this.show(message, 'info', duration); }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) clearTimeout(timer);
    this.timers.delete(id);
    this.items.update(toasts => toasts.filter(toast => toast.id !== id));
  }

  private show(message: string, variant: SrToastVariant, duration: number): number {
    const id = this.nextId++;
    this.items.update(toasts => [...toasts, { id, message, variant }]);
    if (duration > 0) this.timers.set(id, setTimeout(() => this.dismiss(id), duration));
    return id;
  }
}
