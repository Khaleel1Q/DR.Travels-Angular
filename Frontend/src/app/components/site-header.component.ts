import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { User } from '../travel.models';
import { PageView } from '../page.models';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './site-header.component.html'
})
export class SiteHeaderComponent {
  @Input() user: User | null = null;
  @Input() view: PageView = 'search';
  @Output() navigate = new EventEmitter<PageView>();
  @Output() showBookings = new EventEmitter<void>();
  @Output() signOut = new EventEmitter<void>();
}
