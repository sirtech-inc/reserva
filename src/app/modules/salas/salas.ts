import { Component, inject, OnInit, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { SalaService } from "./services/sala.service";
import { Sala } from "./models/sala.interface";
import { CommonModule } from "@angular/common";
import { ConfirmDialogComponent } from "../../components/confirm-dialog/confirm-dialog";
import { HotToastService } from "@ngxpert/hot-toast";
import { UtcDatePipe } from "../../utils/utc-date.pipe";

@Component({
  selector: 'app-salas',
  templateUrl: './salas.html',
  standalone: true,
  imports: [RouterLink, CommonModule, ConfirmDialogComponent, UtcDatePipe],
})
export class Salas implements OnInit {
  private readonly _salaService = inject(SalaService);
  private readonly _toastService = inject(HotToastService);

  salas = signal<Sala[]>([]);
  loading = signal<boolean>(false);
  showConfirmDialog = signal<boolean>(false);
  selectedSala = signal<Sala | null>(null);

  ngOnInit(): void {
    this.listSalas();
  }

  listSalas(): void {
    this.loading.set(true);
    this._salaService.listSalas().subscribe({
      next: (response) => {
        console.log(response);
        this.salas.set(response);
        this.loading.set(false);
      },
      error: (error) => {
        console.error(error);
        this.loading.set(false);
      }
    });
  }

  deleteSala(item: Sala): void {
    this.selectedSala.set(item);
    this.showConfirmDialog.set(true);
  }

  onConfirmDelete(): void {
    const sala = this.selectedSala();
    
    if (sala) {
      this.loading.set(true);
      // Invertimos el estado actual para activar/inactivar
      const newStatus = !sala.status;
      
      this._salaService.inactiveOrActiveSala(sala.id, newStatus).subscribe({
        next: (response) => {
          console.log('Sala actualizada:', response);
          this._toastService.success(response?.message || 'Sala actualizada con éxito');
          this.showConfirmDialog.set(false);
          this.listSalas(); // Refrescar la lista
        },
        error: (error) => {
          console.error('Error al actualizar sala:', error);
          this.loading.set(false);
          this.showConfirmDialog.set(false);
        }
      });
    }
  }

  onCancelDelete(): void {
    this.showConfirmDialog.set(false);
  }
}
