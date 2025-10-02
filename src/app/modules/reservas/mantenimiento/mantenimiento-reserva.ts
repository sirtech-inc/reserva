import { CommonModule } from "@angular/common";
import { Component, inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { HotToastService } from "@ngxpert/hot-toast";
import { ReservaService } from "../services/reserva.service";
import { UsuarioService } from "../../usuarios/services/usuario.service";
import { Usuario } from "../../usuarios/models/usuario.interface";
import { Sala } from "../../salas/models/sala.interface";
import { SalaService } from "../../salas/services/sala.service";
import { ReservaRequest } from "../models/reserva.interface";

@Component({
  selector: 'app-mantenimiento-reservas',
  templateUrl: './mantenimiento-reserva.html',
  standalone: true,
   imports: [ReactiveFormsModule, CommonModule],
})
export class MantenimientoReservas implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _toastService = inject(HotToastService);

  private readonly _reservaService = inject(ReservaService);
  private readonly _usuarioService = inject(UsuarioService);
  private readonly _salaService = inject(SalaService);


  id: string = '';
  isLoading = false;
  usuarios: Usuario[] = [];
  salas: Sala[] = [];

  form: FormGroup = this._fb.group({
    name: ['', [Validators.required]],
    userId: ['', [Validators.required]],
    salaId: ['', [Validators.required]],
    date: ['', [Validators.required]],
    startTime: ['', [Validators.required]],
    endTime: ['', [Validators.required]],
  })

  ngOnInit(): void {
    this.getListUsers();
    this.getListSalas();

    this._route.params.subscribe(params => {
        this.id = params['id']; 
        this.getReserva();
    });
  }

  getListUsers() {
    this._usuarioService.getActiveUsuarioSelect().subscribe({
      next: (response) => {
        this.usuarios = response;
      },
      error: (error) => {
        this._toastService.error(error.message);
      }
    })
  }

  getListSalas() {
    this._salaService.getActiveSalaSelect().subscribe({
      next: (response) => {
        this.salas = response;
      },
      error: (error) => {
        this._toastService.error(error.message);
      }
    })
  }

  getReserva() {
    if (this.id && this.id !== 'nuevo') {
      this._reservaService.getReserva(this.id).subscribe({
        next: (response) => {
          const startTimeStr = response.startTime ? this.isoToInputTime(response.startTime) : '';
          const endTimeStr = response.endTime ? this.isoToInputTime(response.endTime) : '';

          console.log(startTimeStr, endTimeStr);

          this.form.reset({
            name: response.name,
            userId: response.userId,
            salaId: response.salaId,
            date: response.date ? this.isoToInputDate(response.date) : '',
            startTime: startTimeStr,
            endTime: endTimeStr,
          })
        },
        error: (error) => {
          this._toastService.error(error.message);
        }
      })
    }
  }
  
  onSubmit(): void {
    if (this.form.invalid) {
      return Object.values(this.form.controls).forEach((control) => {
          control.markAllAsTouched();
      });
    }

    // Validación de horarios: la hora de fin debe ser mayor a la hora de inicio
    const startTime = this.form.value.startTime;
    const endTime = this.form.value.endTime;
    
    if (startTime && endTime) {
      // Convertir las horas a minutos para facilitar la comparación
      const startMinutes = this.timeToMinutes(startTime);
      const endMinutes = this.timeToMinutes(endTime);
      
      if (endMinutes <= startMinutes) {
        this._toastService.error('La hora de fin debe ser mayor a la hora de inicio');
        return;
      }
    }

    const dateStr: string = this.form.value.date;
    const startStr: string = this.form.value.startTime;
    const endStr: string = this.form.value.endTime;

    const payload: ReservaRequest = {
      name: this.form.value.name,
      userId: this.form.value.userId,
      salaId: this.form.value.salaId,
      date: dateStr,
      startTime: startStr,
      endTime: endStr,
    }

    if (this.id && this.id !== 'nuevo') {
      this._reservaService.updateReserva(this.id, payload).subscribe({
        next: (response) => {
          if (response?.success) {
            this._toastService.success(response?.message);
            this._router.navigate(['/reservas']);
          } else {
            this._toastService.warning(response?.message || 'Error al actualizar la reserva');
          }
          
        },
        error: (error) => {
          this._toastService.error(error.message);
        }
      })
    } else {
      this._reservaService.createReserva(payload).subscribe({
        next: (response) => {
          if (response?.success) {
            this._toastService.success(response?.message);
            this._router.navigate(['/reservas']);
          } else {
            this._toastService.warning(response?.message || 'Error al crear la reserva');
          }
        },
        error: (error) => {
          this._toastService.error(error.message);
        }
      })
    }
  }

  // Función auxiliar para convertir tiempo en formato HH:MM a minutos
  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private isoToInputDate(iso: string): string {
    const d = new Date(iso);
    const year = d.getUTCFullYear();
    const month = (d.getUTCMonth() + 1).toString().padStart(2, '0');
    const day = d.getUTCDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private isoToInputTime(iso: string): string {
    const d = new Date(iso);
    const hours = d.getUTCHours().toString().padStart(2, '0');
    const minutes = d.getUTCMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  private composeIsoDate(dateStr: string): string {
    const [y, m, d] = dateStr.split('-').map((v) => parseInt(v, 10));
    const date = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
    return date.toISOString();
  }

  private composeIsoDateTime(dateStr: string, timeStr: string): string {
    const [y, m, d] = dateStr.split('-').map((v) => parseInt(v, 10));
    const [hh, mm] = timeStr.split(':').map((v) => parseInt(v, 10));
    const date = new Date(Date.UTC(y, m - 1, d, hh, mm, 0, 0));
    return date.toISOString();
  }

  onCancel(): void {
    this._router.navigate(['/reservas']);
  }
}