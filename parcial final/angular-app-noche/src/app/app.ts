import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';

interface Cliente {
  id: number;
  nombre?: string;
  correo?: string;
  telefono?: string;
  contacto?: string;
}

interface ClienteForm {
  nombre: string;
  correo: string;
  telefono: string;
  contacto: string;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule, HttpClientModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private readonly API = 'http://localhost:3000/api/clientes';

  clientes: Cliente[] = [];
  loading = false;
  errorMsg = '';
  successMsg = '';

  editingId: number | null = null;
  contactoError = '';

  form: ClienteForm = { nombre: '', correo: '', telefono: '', contacto: '' };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadClientes();
  }

  loadClientes(): void {
    this.loading = true;
    this.http.get<Cliente[]>(this.API).subscribe({
      next: (data) => {
        this.clientes = data;
        this.loading = false;
      },
      error: (err) => {
        this.setError('Error al cargar clientes: ' + (err.message ?? 'desconocido'));
        this.loading = false;
      },
    });
  }

  validateContacto(): void {
    const val = this.form.contacto?.trim() ?? '';
    if (val.length > 0 && val.length < 5) {
      this.contactoError = 'El contacto debe tener al menos 5 caracteres.';
    } else {
      this.contactoError = '';
    }
  }

  private hasValidContacto(): boolean {
    this.validateContacto();
    return !this.contactoError;
  }

  createCliente(): void {
    if (!this.hasValidContacto()) return;

    const payload: Partial<ClienteForm> = {};
    if (this.form.nombre?.trim())   payload['nombre']   = this.form.nombre.trim();
    if (this.form.correo?.trim())   payload['correo']   = this.form.correo.trim();
    if (this.form.telefono?.trim()) payload['telefono'] = this.form.telefono.trim();
    if (this.form.contacto?.trim()) payload['contacto'] = this.form.contacto.trim();

    this.http.post<{ id: number }>(this.API, payload).subscribe({
      next: () => {
        this.setSuccess('Cliente creado exitosamente.');
        this.resetForm();
        this.loadClientes();
      },
      error: (err) => this.setError(err.error?.message ?? 'Error al crear cliente.'),
    });
  }

  startEdit(c: Cliente): void {
    this.editingId     = c.id;
    this.form.nombre   = c.nombre   ?? '';
    this.form.correo   = c.correo   ?? '';
    this.form.telefono = c.telefono ?? '';
    this.form.contacto = c.contacto ?? '';
    this.contactoError = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateCliente(): void {
    if (!this.editingId || !this.hasValidContacto()) return;

    const payload: Partial<ClienteForm> = {
      nombre:   this.form.nombre.trim(),
      correo:   this.form.correo.trim(),
      telefono: this.form.telefono.trim(),
      contacto: this.form.contacto.trim(),
    };

    this.http.put(`${this.API}/${this.editingId}`, payload).subscribe({
      next: () => {
        this.setSuccess('Cliente actualizado exitosamente.');
        this.cancelEdit();
        this.loadClientes();
      },
      error: (err) => this.setError(err.error?.message ?? 'Error al actualizar cliente.'),
    });
  }

  deleteCliente(id: number): void {
    if (!confirm('¿Eliminar este cliente?')) return;
    this.http.delete(`${this.API}/${id}`).subscribe({
      next: () => {
        this.setSuccess('Cliente eliminado.');
        this.loadClientes();
      },
      error: (err) => this.setError(err.error?.message ?? 'Error al eliminar cliente.'),
    });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.resetForm();
  }

  private resetForm(): void {
    this.form = { nombre: '', correo: '', telefono: '', contacto: '' };
    this.contactoError = '';
  }

  private setError(msg: string): void {
    this.errorMsg   = msg;
    this.successMsg = '';
    setTimeout(() => (this.errorMsg = ''), 5000);
  }

  private setSuccess(msg: string): void {
    this.successMsg = msg;
    this.errorMsg   = '';
    setTimeout(() => (this.successMsg = ''), 4000);
  }
}
