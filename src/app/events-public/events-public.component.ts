import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventService, Evenement } from '../admin/services/event.service';

@Component({
  selector: 'app-events-public',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './events-public.component.html'
})
export class EventsPublicComponent implements OnInit {
  eventsToDisplay: Evenement[] = [];
  pageTitle: string = 'Toutes nos Activités';
  isLoading: boolean = true; // ← AJOUTER CETTE LIGNE

  constructor(private eventService: EventService) {}

  ngOnInit(): void {
    this.loadEventsBasedOnUrl();
  }

  loadEventsBasedOnUrl() {
    const url = window.location.pathname; // Ex: "/activities/events"
    console.log('🔍 URL détectée:', url);
    
    this.eventService.getEvenements().subscribe({
      next: (data: Evenement[]) => {
        console.log('✅ Données reçues de l\'API:', data);
        
        if (url.includes('/activities/events')) {
          this.eventsToDisplay = data.filter(event => event.type === 'EVENEMENT');
          this.pageTitle = 'Nos Événements';
          console.log('🎯 Filtrage - Événements seulement:', this.eventsToDisplay.length);
        } 
        else if (url.includes('/activities/competitions')) {
          this.eventsToDisplay = data.filter(event => event.type === 'COMPETITION');
          this.pageTitle = 'Nos Compétitions';
          console.log('🎯 Filtrage - Compétitions seulement:', this.eventsToDisplay.length);
        } 
        else {
          this.eventsToDisplay = data;
          this.pageTitle = 'Toutes nos Activités';
          console.log('🎯 Affichage de tout:', this.eventsToDisplay.length);
        }
        
        this.isLoading = false; // ← CHARGEMENT TERMINÉ
      },
      error: (err: any) => {
        console.error('❌ Erreur API:', err);
        this.isLoading = false; // ← CHARGEMENT TERMINÉ (même en erreur)
        this.loadTestData();
      }
    });
  }

  loadTestData() {
    this.eventsToDisplay = [
      {
        idE: 1,
        titre: 'Événement Test - Bootcamp Code',
        type: 'EVENEMENT',
        date: '2024-01-15',
        nbPlaces: 50,
        image: 'test.jpg'
      },
      {
        idE: 2, 
        titre: 'Compétition Test - Hackathon',
        type: 'COMPETITION', 
        date: '2024-01-20',
        nbPlaces: 30,
        image: 'test2.jpg'
      }
    ];
    this.pageTitle = 'Données de test';
  }

  getImageUrl(image: string | undefined): string {
    if (!image) return 'assets/default-event.jpg';
    return `http://localhost:8081/api/admin/evenement/image/${image}`;
  }
}