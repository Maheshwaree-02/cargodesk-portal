import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Shipment,
  ShipmentDetail,
  CreateShipmentRequest,
  UpdateShipmentRequest,
  UpdateStatusRequest,
  DashboardStats,
  TrackingHistory
} from '../models/shipment.model';

@Injectable({
  providedIn: 'root'
})
export class ShipmentService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5001/api';

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard/stats`);
  }

  getShipments(search?: string, status?: string): Observable<Shipment[]> {
    let params = new HttpParams();
    if (search && search.trim()) {
      params = params.set('search', search.trim());
    }
    if (status && status !== 'All') {
      params = params.set('status', status);
    }
    return this.http.get<Shipment[]>(`${this.apiUrl}/shipments`, { params });
  }

  getShipmentById(id: number): Observable<ShipmentDetail> {
    return this.http.get<ShipmentDetail>(`${this.apiUrl}/shipments/${id}`);
  }

  trackShipment(bookingNumber: string): Observable<ShipmentDetail> {
    return this.http.get<ShipmentDetail>(`${this.apiUrl}/shipments/track/${encodeURIComponent(bookingNumber.trim())}`);
  }

  createShipment(payload: CreateShipmentRequest): Observable<ShipmentDetail> {
    return this.http.post<ShipmentDetail>(`${this.apiUrl}/shipments`, payload);
  }

  updateShipment(id: number, payload: UpdateShipmentRequest): Observable<ShipmentDetail> {
    return this.http.put<ShipmentDetail>(`${this.apiUrl}/shipments/${id}`, payload);
  }

  updateShipmentStatus(id: number, payload: UpdateStatusRequest): Observable<ShipmentDetail> {
    return this.http.put<ShipmentDetail>(`${this.apiUrl}/shipments/${id}/status`, payload);
  }

  getShipmentHistory(id: number): Observable<TrackingHistory[]> {
    return this.http.get<TrackingHistory[]>(`${this.apiUrl}/shipments/${id}/history`);
  }

  deleteShipment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/shipments/${id}`);
  }
}
