import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [RouterModule], // ← AJOUTER RouterModule ICI
  templateUrl: './events.component.html',
  styleUrl: './events.component.css'
})
export class EventsComponent {
}