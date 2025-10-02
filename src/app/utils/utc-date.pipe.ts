import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'utcDate',
  standalone: true
})
export class UtcDatePipe implements PipeTransform {

  transform(value: string | Date, format: string = 'dd/MM/yyyy'): string | null {
    if (!value) return null;
    
    // Si es una fecha UTC (termina en Z), la parseamos correctamente
    if (typeof value === 'string' && value.endsWith('Z')) {
      const date = new Date(value);
      
      // Para formatos de hora, usar la fecha original con sus horas UTC
      if (format === 'HH:mm' || format.includes('HH:mm')) {
        return this.formatDate(date, format);
      }
      
      // Para formatos de fecha, crear una nueva fecha sin horas para evitar cambio de día
      const utcDate = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
      return this.formatDate(utcDate, format);
    }
    
    // Para otros casos, crear fecha normal
    const date = new Date(value);
    return this.formatDate(date, format);
  }

  private formatDate(date: Date, format: string): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    // Para horas, usar UTC para evitar conversión de zona horaria
    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');

    switch (format) {
      case 'dd/MM/yyyy':
        return `${day}/${month}/${year}`;
      case 'HH:mm':
        return `${hours}:${minutes}`;
      case 'dd/MM/yyyy HH:mm':
        return `${day}/${month}/${year} ${hours}:${minutes}`;
      default:
        return `${day}/${month}/${year}`;
    }
  }
}