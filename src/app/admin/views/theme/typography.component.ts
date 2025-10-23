import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService, Evenement } from '../../services/event.service';

@Component({
  selector: 'app-typography',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './typography.component.html'
})
export class TypographyComponent implements OnInit {
  competitions: Evenement[] = [];
  showModal = false;
  modalTitle = '';
  currentCompetition: Evenement = { type: 'COMPETITION', titre: '', date: '', nbPlaces: 0 };
  selectedFile?: File;

  constructor(private eventService: EventService) {}

  ngOnInit(): void {
    this.loadCompetitions();
  }

  loadCompetitions() {
    // CORRECTION : Utilisez getEvenements() et filtrez côté frontend temporairement
    this.eventService.getEvenements().subscribe({
      next: (data: Evenement[]) => {
        // Filtrage côté frontend
        this.competitions = data.filter(event => event.type === 'COMPETITION');
        console.log('Compétitions chargées:', this.competitions);
      },
      error: (err: any) => {
        console.error('Erreur chargement compétitions', err);
        this.competitions = [];
      },
    });
  }

  openModal(action: 'add' | 'edit', competition?: Evenement) {
    this.showModal = true;
    this.selectedFile = undefined;

    if (action === 'add') {
      this.modalTitle = 'Ajouter une compétition';
      this.currentCompetition = { type: 'COMPETITION', titre: '', date: '', nbPlaces: 0 };
    } else {
      this.modalTitle = 'Modifier une compétition';
      this.currentCompetition = { ...competition! };
      if (this.currentCompetition.date) {
        this.currentCompetition.date = this.currentCompetition.date.split('T')[0];
      }
    }
  }

  closeModal() {
    this.showModal = false;
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  saveCompetition() {
    // S'assurer que le type reste COMPÉTITION
    this.currentCompetition.type = 'COMPETITION';

    if (this.currentCompetition.idE) {
      this.eventService.updateEvenement(this.currentCompetition.idE, this.currentCompetition).subscribe({
        next: (updated: Evenement) => {
          if (this.selectedFile) {
            this.uploadImage(updated.idE!);
          } else {
            this.loadCompetitions();
            this.closeModal();
          }
        },
        error: (err: any) => console.error('Erreur modification:', err)
      });
    } else {
      this.eventService.addEvenement(this.currentCompetition).subscribe({
        next: (created: Evenement) => {
          if (this.selectedFile) {
            this.uploadImage(created.idE!);
          } else {
            this.loadCompetitions();
            this.closeModal();
          }
        },
        error: (err: any) => console.error('Erreur ajout:', err)
      });
    }
  }

  uploadImage(competitionId: number) {
    if (!this.selectedFile) return;
    
    this.eventService.uploadImage(competitionId, this.selectedFile).subscribe({
      next: () => {
        this.loadCompetitions();
        this.closeModal();
      },
      error: (err: any) => console.error('Erreur upload image:', err)
    });
  }

  supprimerCompetition(id: number | undefined) {
    if (!id) return;
    
    if (confirm('Voulez-vous vraiment supprimer cette compétition ?')) {
      this.eventService.deleteEvenement(id).subscribe({
        next: () => this.loadCompetitions(),
        error: (err: any) => console.error('Erreur suppression:', err),
      });
    }
  }
}