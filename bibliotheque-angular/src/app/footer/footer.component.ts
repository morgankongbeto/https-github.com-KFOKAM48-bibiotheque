import { Component } from '@angular/core';
import { I18nService } from '../_service/i18n.service';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {

  currentYear = new Date().getFullYear();

  constructor(public i18n: I18nService) {}
}
