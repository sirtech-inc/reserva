import { Component, inject, OnInit, signal } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { finalize } from "rxjs/operators";
import { SalaService } from "../services/sala.service";
import { HotToastService } from "@ngxpert/hot-toast"; 

@Component({
  selector: 'app-mantenimiento-salas',
  templateUrl: './mantenimiento-sala.html',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
})
export class MantenimientoSalas implements OnInit {
    private readonly _fb = inject(FormBuilder);
    private readonly _route = inject(ActivatedRoute);
    private readonly _router = inject(Router);
    private readonly _salaService = inject(SalaService);
    private readonly _toastService = inject(HotToastService);

    id: string = '';
    isLoading = false;
 
    salaForm: FormGroup = this._fb.group({
        name: ['', Validators.required],
    });

    ngOnInit(): void {
        this._route.params.subscribe(params => {
            this.id = params['id'];
            this.loadSala();
        });
    }

    loadSala(): void {
        if (this.id && this.id !== 'nuevo') {
            this._salaService.getSala(this.id)
            .subscribe({
                next: (response) => {
                    console.log('Sala cargada exitosamente:', response);
                    this.salaForm.patchValue(response);
                },
                error: (error) => {
                    console.error('Error al cargar la sala:', error);
                    // Aquí se podría mostrar un mensaje de error
                }
            });
        }
    }
 
    onSubmit(): void {
        if (this.salaForm.invalid) {
            return Object.values(this.salaForm.controls).forEach((control) => {
                control.markAllAsTouched();
            });
        }

        this.isLoading = true;

        if (this.id && this.id !== 'nuevo') {
            this._salaService.updateSala(this.id, this.salaForm.value)
            .pipe(
                finalize(() => this.isLoading = false)
            )
            .subscribe({
                next: (response) => {
                    console.log('Sala guardada exitosamente:', response);
                    this._toastService.success(response?.message || 'Sala actualizada exitosamente');
                    // Redirigir a la lista de salas
                    this._router.navigate(['/salas']);
                },
                error: (error) => {
                    console.error('Error al guardar la sala:', error);
                    // Aquí se podría mostrar un mensaje de error
                }
            });
        } else {
            this._salaService.createSala(this.salaForm.value)
            .pipe(
                finalize(() => this.isLoading = false)
            )
            .subscribe({
                next: (response) => {
                    console.log('Sala guardada exitosamente:', response);
                    this._toastService.success(response?.message || 'Sala guardada exitosamente');
                    // Redirigir a la lista de salas
                    this._router.navigate(['/salas']);
                },
                error: (error) => {
                    console.error('Error al guardar la sala:', error);
                    // Aquí se podría mostrar un mensaje de error
                }
            });
        }

        
    }

    onCancel(): void {
        this._router.navigate(['/salas']);
    }
}
