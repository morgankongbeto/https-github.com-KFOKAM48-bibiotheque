import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserAuthService } from '../_service/user-auth.service';
import { UsersService } from '../_service/users.service';
import { ThemeService } from '../_service/theme.service';
import { I18nService, Lang } from '../_service/i18n.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  mobileOpen = false;
  isScrolled = false;
  isDarkMode = this.themeService.isDark;
  username = this.userAuthService.getName();

  constructor(
    private userAuthService: UserAuthService,
    private router: Router,
    public userService: UsersService,
    public themeService: ThemeService,
    public i18n: I18nService,
  ) {
    this.themeService.theme$.subscribe(() => {
      this.isDarkMode = this.themeService.isDark;
    });
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', () => {
        this.isScrolled = window.scrollY > 10;
      });
    }
  }

  get isLoggedIn(): boolean {
    return !!this.userAuthService.isLoggedIn();
  }

  get isAdmin(): boolean {
    return this.userService.roleMatch(['Admin']);
  }

  get lang(): string {
    return this.i18n.lang;
  }

  public logout() {
    this.userAuthService.clear();
    this.mobileOpen = false;
    this.router.navigate(['/']);
  }

  toggleMobile(): void {
    this.mobileOpen = !this.mobileOpen;
  }

  closeMobile(): void {
    this.mobileOpen = false;
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleLang(): void {
    this.i18n.toggleLang();
  }
}
