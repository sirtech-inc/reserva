import { CommonModule } from "@angular/common";
import { Component, inject, OnInit, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { HotToastService } from "@ngxpert/hot-toast";
import { UsuarioService } from "./services/usuario.service";
import { Usuario } from "./models/usuario.interface";
import { ConfirmDialogComponent } from "../../components/confirm-dialog/confirm-dialog";
import { UtcDatePipe } from "../../utils/utc-date.pipe";

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.html',
  imports: [RouterLink, CommonModule, ConfirmDialogComponent, UtcDatePipe],
})
export class Usuarios implements OnInit {
  private readonly _usuarioService = inject(UsuarioService);
  private readonly _toastService = inject(HotToastService);
  
  selectedUsuario = signal<Usuario | null>(null);
  showConfirmDialog = signal<boolean>(false);
  usuarios = signal<Usuario[]>([]);
  loading = signal<boolean>(false);

  ngOnInit(): void {
    this.listUsuarios();
  }

  listUsuarios(): void {
    this.loading.set(true);
    this._usuarioService.getUsuarios().subscribe({
      next: (response) => {
        console.log(response);
        this.usuarios.set(response);
        this.loading.set(false);
      },
      error: (error) => {
        console.error(error);
        this.loading.set(false);
      }
    });
  }

  deleteUsuario(item: Usuario): void {
    this.selectedUsuario.set(item);
    this.showConfirmDialog.set(true);
  }

   onConfirmDelete(): void {
    const usuario = this.selectedUsuario();
    
    if (usuario) {
      this.loading.set(true);
      // Invertimos el estado actual para activar/inactivar
      const newStatus = !usuario.status;
      
      this._usuarioService.inactiveOrActiveUsuario(usuario.id, newStatus).subscribe({
        next: (response) => {
          console.log('Usuario actualizado:', response);
          this._toastService.success(response?.message || 'Usuario actualizado con éxito');
          this.showConfirmDialog.set(false);
          this.listUsuarios(); // Refrescar la lista
        },
        error: (error) => {
          console.error('Error al actualizar usuario:', error);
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
