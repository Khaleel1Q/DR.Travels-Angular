import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  templateUrl: './site-footer.component.html'
})
export class SiteFooterComponent {
  @Input() currentYear = new Date().getFullYear();
}
