import { Component, inject, OnInit, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { ReservaService } from "./services/reserva.service";
import { HotToastService } from "@ngxpert/hot-toast";
import { Reserva } from "./models/reserva.interface";
import { CommonModule } from "@angular/common";
import { ConfirmDialogComponent } from "../../components/confirm-dialog/confirm-dialog";
import { UtcDatePipe } from "../../utils/utc-date.pipe";

@Component({
  selector: 'app-reservas',
  templateUrl: './reservas.html',
  standalone: true,
  imports: [RouterLink, CommonModule, ConfirmDialogComponent, UtcDatePipe],
})
export class Reservas implements OnInit {
  private readonly _reservaService = inject(ReservaService);
  private readonly _toastService = inject(HotToastService);

  selectedReserva = signal<Reserva | null>(null);
  showConfirmDialog = signal<boolean>(false);
  reservas: Reserva[] = [];
  loading = signal(false);

  ngOnInit(): void {
    this.getReservas();
  }

  getReservas() {
    this.loading.set(true);
    this._reservaService.getReservas().subscribe({
      next: (response) => {
        this.reservas = response || []
        this.loading.set(false);
      },
      error: (error) => {
        this._toastService.error(error.message);
        this.loading.set(false);
      }
    })
  }

  deleteReserva(reserva: Reserva) {
    this.selectedReserva.set(reserva);
    this.showConfirmDialog.set(true);
  }

  onConfirmDelete(): void {
    const reserva = this.selectedReserva();
    
    if (reserva) {
      this.loading.set(true);
      // Invertimos el estado actual para activar/inactivar
      const newStatus = !reserva.status;
      
      this._reservaService.inactiveOrActiveReserva(reserva.id, newStatus).subscribe({
        next: (response) => {
          console.log('Reserva actualizada:', response);
          this._toastService.success(response?.message || 'Reserva actualizada con éxito');
          this.showConfirmDialog.set(false);
          this.getReservas(); // Refrescar la lista
        },
        error: (error) => {
          console.error('Error al actualizar reserva:', error);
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