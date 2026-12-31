import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../envinronments/environment';
import { Appointment, AppointmentRequest } from '../domains/Appointment';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {

  constructor(private _httpClient: HttpClient) { }

  /** Every clinic's appointments for admins, only their own clinic's for clinic staff. */
  findAll(): Observable<Appointment[]>{
    return this._httpClient.get<Appointment[]>(`${environment.apiUrl}api/appointments`);
  }

  save(body: AppointmentRequest): Observable<Appointment>{
    return this._httpClient.post<Appointment>(`${environment.apiUrl}api/appointments/create`, body);
  }

  cancel(id: number): Observable<Appointment>{
    return this._httpClient.put<Appointment>(`${environment.apiUrl}api/appointments/${id}/cancel`, null);
  }
}
