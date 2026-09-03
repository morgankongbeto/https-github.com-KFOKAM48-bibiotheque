import { Component } from '@angular/core';
import { BackendStatusService } from './_service/backend-status.service';
import { I18nService } from './_service/i18n.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'KGT Library';

  constructor(
    public backendStatus: BackendStatusService,
    public i18n: I18nService,
  ) {}

  retryConnection(): void {
    this.backendStatus.setOffline(false);
    // Trigger a small request to check if backend is back
    fetch('/api/health', { method: 'GET' })
      .then(() => this.backendStatus.setOffline(false))
      .catch(() => this.backendStatus.setOffline(true));
  }
}
