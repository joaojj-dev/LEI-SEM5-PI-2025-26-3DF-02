import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private readonly LANGUAGE_KEY = 'selectedLanguage';

  constructor(private translate: TranslateService) {
    this.initializeLanguage();
  }

  private initializeLanguage(): void {
    // Set available languages
    this.translate.addLangs(['en', 'pt']);

    // Get saved language or use browser language
    const savedLang = this.getSavedLanguage();
    const browserLang = this.translate.getBrowserLang();
    const defaultLang = savedLang || (browserLang?.match(/en|pt/) ? browserLang : 'en');

    this.translate.setDefaultLang('en');
    this.translate.use(defaultLang);
    this.saveLanguage(defaultLang);
  }

  changeLanguage(lang: string): void {
    this.translate.use(lang);
    this.saveLanguage(lang);
  }

  getCurrentLanguage(): string {
    return this.translate.currentLang || this.getSavedLanguage() || 'en';
  }

  private saveLanguage(lang: string): void {
    localStorage.setItem(this.LANGUAGE_KEY, lang);
  }

  private getSavedLanguage(): string | null {
    return localStorage.getItem(this.LANGUAGE_KEY);
  }

  getAvailableLanguages(): Array<{ code: string; name: string }> {
    return [
      { code: 'en', name: 'English' },
      { code: 'pt', name: 'Português' }
    ];
  }
}

