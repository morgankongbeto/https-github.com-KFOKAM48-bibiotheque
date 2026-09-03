import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {

  private currentTheme = new BehaviorSubject<Theme>(this.loadTheme());
  theme$ = this.currentTheme.asObservable();

  constructor() {
    this.applyTheme(this.currentTheme.value);
  }

  get theme(): Theme {
    return this.currentTheme.value;
  }

  get isDark(): boolean {
    return this.currentTheme.value === 'dark';
  }

  setTheme(theme: Theme): void {
    this.currentTheme.next(theme);
    localStorage.setItem('riwaq-theme', theme);
    this.applyTheme(theme);
  }

  toggleTheme(): void {
    this.setTheme(this.currentTheme.value === 'dark' ? 'light' : 'dark');
  }

  private applyTheme(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
  }

  private loadTheme(): Theme {
    const saved = localStorage.getItem('riwaq-theme') as Theme;
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    // Default to dark (KGT Library signature look)
    return 'dark';
  }
}
