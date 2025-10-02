import { CommonModule } from "@angular/common";
import { Component, inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { HotToastService } from "@ngxpert/hot-toast";
import { UsuarioService } from "../services/usuario.service";
import { finalize } from "rxjs";
import { UsuarioRequest } from "../models/usuario.interface";

@Component({
  selector: 'app-mantenimiento-usuarios',
  templateUrl: './mantenimiento-usuario.html',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
})
export class MantenimientoUsuarios implements OnInit {
    private readonly _fb = inject(FormBuilder);
    private readonly _route = inject(ActivatedRoute);
    private readonly _router = inject(Router);
    private readonly _toastService = inject(HotToastService);
    private readonly _usuarioService = inject(UsuarioService);

    id: string = '';
    isLoading = false;
 
    form: FormGroup = this._fb.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: [''],
        confirmPassword: [''],
    });


    ngOnInit(): void {
        this._route.params.subscribe(params => {
            this.id = params['id'];
            
            // Si es un nuevo usuario, las contraseñas son obligatorias
            if (!this.id || this.id === 'nuevo') {
                this.form.get('password')?.setValidators(Validators.required);
                this.form.get('confirmPassword')?.setValidators(Validators.required);
                this.form.get('password')?.updateValueAndValidity();
                this.form.get('confirmPassword')?.updateValueAndValidity();
            }
            
            this.loadUsuario();
        });
    }

    loadUsuario(): void {
        if (this.id && this.id !== 'nuevo') {
            this._usuarioService.getUsuario(this.id)
            .subscribe({
                next: (response) => {
                    console.log('Usuario cargado exitosamente:', response);
                    this.form.patchValue(response);
                },
                error: (error) => {
                    console.error('Error al cargar el usuario:', error);
                    // Aquí se podría mostrar un mensaje de error
                }
            });
        }
    }

    onSubmit(): void {
        if (this.form.invalid) {
            return Object.values(this.form.controls).forEach((control) => {
                control.markAllAsTouched();
            });
        }

        const password = this.form.get('password')?.value;
        const confirmPassword = this.form.get('confirmPassword')?.value;
        
        // Solo validamos las contraseñas si es un usuario nuevo o si se ha ingresado alguna contraseña
        if ((!this.id || this.id === 'nuevo') && password !== confirmPassword) {
            this._toastService.error('Las contraseñas no coinciden');
            return;
        }

        this.isLoading = true;

        const payload: UsuarioRequest = {
            name: this.form.get('name')?.value,
            email: this.form.get('email')?.value,
        };

        // Solo incluimos la contraseña en el payload si se ha ingresado alguna
        if (password) {
            payload.password = password;
        }

        if (this.id && this.id !== 'nuevo') {
            this._usuarioService.updateUsuario(this.id, payload)
            .pipe(
                finalize(() => this.isLoading = false)
            )
            .subscribe({
                next: (response) => {
                    console.log('Usuario actualizado exitosamente:', response);
                    this._toastService.success(response?.message || 'Usuario actualizado exitosamente');
                    // Redirigir a la lista de usuarios
                    this._router.navigate(['/usuarios']);
                },
                error: (error) => {
                    console.error('Error al actualizar el usuario:', error);
                    // Aquí se podría mostrar un mensaje de error
                }
            });
        } else {
            this._usuarioService.createUsuario(payload)
            .pipe(
                finalize(() => this.isLoading = false)
            )
            .subscribe({
                next: (response) => {
                    console.log('Usuario guardado exitosamente:', response);
                    this._toastService.success(response?.message || 'Usuario guardado exitosamente');
                    // Redirigir a la lista de usuarios
                    this._router.navigate(['/usuarios']);
                },
                error: (error) => {
                    console.error('Error al guardar el usuario:', error);
                    // Aquí se podría mostrar un mensaje de error
                }
            });
        }
    }

    onCancel(): void {
        this._router.navigate(['/usuarios']);
    }
}
