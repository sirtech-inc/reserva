import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./layouts/layout').then((mod) => mod.MainLayout),
        children: [
            {
                path: 'reservas',
                loadComponent: () => import('./modules/reservas/reservas').then((mod) => mod.Reservas),
            },
            {
                path: 'reservas/:id',
                loadComponent: () => import('./modules/reservas/mantenimiento/mantenimiento-reserva').then((mod) => mod.MantenimientoReservas),
            },
            {
                path: 'salas',
                loadComponent: () => import('./modules/salas/salas').then((mod) => mod.Salas),
            },
            {
                path: 'salas/:id',
                loadComponent: () => import('./modules/salas/mantenimiento/mantenimiento-sala').then((mod) => mod.MantenimientoSalas),
            },
            {
                path: 'usuarios',
                loadComponent: () => import('./modules/usuarios/usuarios').then((mod) => mod.Usuarios),
            },
            {
                path: 'usuarios/:id',
                loadComponent: () => import('./modules/usuarios/mantenimiento/mantenimiento-usuario').then((mod) => mod.MantenimientoUsuarios),
            },
            {
                path: '**',
                redirectTo: 'reservas',
            }
        ]
    },
   
];
