import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService, Evenement } from '../../services/event.service';

@Component({
  selector: 'app-colors',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './colors.component.html'
})
export class ColorsComponent implements OnInit {
  evenements: Evenement[] = [];
  showModal = false;
  modalTitle = '';
  currentEvent: Evenement = { 
    type: 'EVENEMENT', 
    titre: '', 
    date: '', 
    nbPlaces: 0 
  };
  selectedFile?: File;

  constructor(private eventService: EventService) {}

  ngOnInit(): void {
    this.loadEvenements();
  }

  loadEvenements() {
    console.log('🔄 Chargement des événements...');
    
    this.eventService.getEvenements().subscribe({
      next: (data: Evenement[]) => {
        // Filtrage côté frontend pour n'afficher que les ÉVÉNEMENTS
        this.evenements = data.filter(event => event.type === 'EVENEMENT');
        console.log('✅ Événements chargés:', this.evenements);
      },
      error: (err: any) => {
        console.error('❌ Erreur chargement événements:', err);
        this.evenements = [];
      }
    });
  }

  openModal(action: 'add' | 'edit', event?: Evenement) {
    this.showModal = true;
    this.selectedFile = undefined;

    if (action === 'add') {
      this.modalTitle = 'Ajouter un événement';
      this.currentEvent = { 
        type: 'EVENEMENT', 
        titre: '', 
        date: '', 
        nbPlaces: 0 
      };
    } else {
      this.modalTitle = 'Modifier un événement';
      this.currentEvent = { ...event! };
      if (this.currentEvent.date) {
        this.currentEvent.date = this.currentEvent.date.split('T')[0];
      }
    }
  }

  closeModal() {
    this.showModal = false;
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  saveEvent() {
    // S'assurer que le type reste ÉVÉNEMENT
    this.currentEvent.type = 'EVENEMENT';

    if (this.currentEvent.idE) {
      // Modification
      this.eventService.updateEvenement(this.currentEvent.idE, this.currentEvent).subscribe({
        next: (updated: Evenement) => {
          if (this.selectedFile) {
            this.uploadImage(updated.idE!);
          } else {
            this.loadEvenements();
            this.closeModal();
          }
        },
        error: (err: any) => console.error('❌ Erreur modification:', err)
      });
    } else {
      // Ajout
      this.eventService.addEvenement(this.currentEvent).subscribe({
        next: (created: Evenement) => {
          if (this.selectedFile) {
            this.uploadImage(created.idE!);
          } else {
            this.loadEvenements();
            this.closeModal();
          }
        },
        error: (err: any) => console.error('❌ Erreur ajout:', err)
      });
    }
  }

  uploadImage(eventId: number) {
    if (!this.selectedFile) return;
    
    this.eventService.uploadImage(eventId, this.selectedFile).subscribe({
      next: () => {
        this.loadEvenements();
        this.closeModal();
      },
      error: (err: any) => console.error('❌ Erreur upload image:', err)
    });
  }

  supprimerEvenement(id: number | undefined) {
    if (!id) return;
    
    if (confirm('Voulez-vous vraiment supprimer cet événement ?')) {
      this.eventService.deleteEvenement(id).subscribe({
        next: () => {
          this.loadEvenements();
          console.log('✅ Événement supprimé');
        },
        error: (err: any) => console.error('❌ Erreur suppression:', err)
      });
    }
  }
}