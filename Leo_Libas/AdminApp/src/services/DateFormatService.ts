import { Injectable, computed, signal } from '@angular/core';

export interface DateFormatOption {
  value: string;
  label: string;
  headerLabel: string;
}

const DEFAULT_DATE_FORMAT = 'dd/MM/yyyy hh:mm';
const STORAGE_KEY = 'leoLibas.dateFormat';

export const DATE_FORMAT_OPTIONS: DateFormatOption[] = [
  { value: 'dd/MM/yyyy hh:mm', label: 'DD/MM/YYYY', headerLabel: 'DD/MM' },
  { value: 'd MMM yyyy hh:mm', label: 'DD MMM YYYY', headerLabel: 'DD MMM' }
];

@Injectable({
  providedIn: 'root'
})
export class DateFormatService {
  readonly options = DATE_FORMAT_OPTIONS;
  private readonly selectedFormatSignal = signal(this.loadSelectedFormat());
  readonly selectedFormat = this.selectedFormatSignal.asReadonly();
  readonly selectedFormatLabel = computed(() => {
    return this.options.find(option => option.value === this.selectedFormatSignal())?.headerLabel ?? this.selectedFormatSignal();
  });

  setFormat(format: string): void {
    const option = this.options.find(item => item.value === format);
    if (!option) {
      return;
    }

    this.selectedFormatSignal.set(option.value);

    try {
      localStorage.setItem(STORAGE_KEY, option.value);
    } catch {}
  }

  private loadSelectedFormat(): string {
    try {
      const savedFormat = localStorage.getItem(STORAGE_KEY);
      return this.options.some(option => option.value === savedFormat) ? savedFormat! : DEFAULT_DATE_FORMAT;
    } catch {
      return DEFAULT_DATE_FORMAT;
    }
  }
}
