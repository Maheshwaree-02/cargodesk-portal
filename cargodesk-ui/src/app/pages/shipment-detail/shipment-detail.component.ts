import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ShipmentService } from '../../services/shipment.service';
import { ShipmentDetail } from '../../models/shipment.model';

@Component({
  selector: 'app-shipment-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="shipment-detail-page" *ngIf="shipment">
      <!-- Page Navigation Header -->
      <div class="page-header">
        <div>
          <a routerLink="/shipments" class="back-link">← Back to Shipments</a>
          <div class="title-with-badge">
            <h1 class="page-title">{{ shipment.bookingNumber }}</h1>
            <span class="badge" [ngClass]="'badge-' + shipment.status.toLowerCase().replace(' ', '-')">
              {{ shipment.status }}
            </span>
          </div>
          <p class="page-subtitle">Registered on {{ shipment.createdAt | date:'medium' }}</p>
        </div>

        <div class="actions">
          <a [routerLink]="['/shipments', shipment.id, 'edit']" class="btn btn-secondary">
            Edit Consignment
          </a>
          <button (click)="openStatusModal()" class="btn btn-primary" [disabled]="shipment.status === 'Delivered'">
            Update Status
          </button>
        </div>
      </div>

      <!-- Main Overview Cards Grid -->
      <div class="details-grid">
        <!-- Card 1: Consignment Summary -->
        <div class="card detail-card">
          <h2 class="card-title">Consignment & Route</h2>
          <div class="detail-list mt-3">
            <div class="detail-item">
              <span class="item-label">Origin Location</span>
              <span class="item-val font-semibold">{{ shipment.origin }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">Destination Location</span>
              <span class="item-val font-semibold">{{ shipment.destination }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">Estimated Delivery (ETA)</span>
              <span class="item-val font-mono">{{ shipment.estimatedDeliveryDate | date:'fullDate' }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">Last Updated</span>
              <span class="item-val">{{ shipment.updatedAt ? (shipment.updatedAt | date:'medium') : 'No modifications' }}</span>
            </div>
          </div>
        </div>

        <!-- Card 2: Cargo & Customer Information -->
        <div class="card detail-card">
          <h2 class="card-title">Container & Customer</h2>
          <div class="detail-list mt-3">
            <div class="detail-item">
              <span class="item-label">Container Unit #</span>
              <span class="item-val font-mono font-bold">{{ shipment.containerNumber }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">Container Type</span>
              <span class="item-val">{{ shipment.containerType }} Standard Cargo</span>
            </div>
            <div class="detail-item">
              <span class="item-label">Customer / Consignor</span>
              <span class="item-val font-semibold">{{ shipment.customerName }}</span>
            </div>
            <div class="detail-item">
              <span class="item-label">Contact Email</span>
              <span class="item-val font-mono">{{ shipment.customerEmail }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Tracking History Timeline -->
      <div class="card mt-6">
        <h2 class="card-title">Audit & Tracking Milestones ({{ shipment.trackingHistories.length }})</h2>
        <p class="card-subtitle">Immutable chronological audit trail of state transitions and checkpoint scans.</p>

        <div class="timeline mt-4">
          <div *ngFor="let h of shipment.trackingHistories; let first = first" class="timeline-item" [class.latest]="first">
            <div class="timeline-marker">
              <div class="marker-dot"></div>
              <div class="marker-line"></div>
            </div>
            <div class="timeline-content">
              <div class="timeline-header">
                <span class="badge" [ngClass]="'badge-' + h.newStatus.toLowerCase().replace(' ', '-')">
                  {{ h.newStatus }}
                </span>
                <span class="timeline-location font-semibold">📍 {{ h.location }}</span>
                <span class="timeline-time">{{ h.updatedAt | date:'medium' }}</span>
              </div>
              <p class="timeline-remarks">{{ h.remarks || 'Status checkpoint verified.' }}</p>
              <div *ngIf="h.previousStatus" class="timeline-transition">
                Transitioned from: <span class="prev-status">{{ h.previousStatus }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Update Status Modal -->
      <div *ngIf="showStatusModal" class="modal-backdrop">
        <div class="modal card">
          <div class="modal-header">
            <h3>Update Shipment Status</h3>
            <button (click)="closeStatusModal()" class="close-btn">✕</button>
          </div>
          <div class="modal-body">
            <div *ngIf="modalError" class="modal-error">
              {{ modalError }}
            </div>
            <p class="modal-info">Current Status: <strong>{{ shipment.status }}</strong></p>

            <div class="form-group mt-3">
              <label class="form-label">Next Status <span class="required">*</span></label>
              <select [(ngModel)]="statusUpdate.status" class="form-control">
                <option *ngFor="let opt of allowedNextStatuses" [value]="opt">{{ opt }}</option>
              </select>
            </div>

            <div class="form-group mt-3">
              <label class="form-label">Checkpoint Location <span class="required">*</span></label>
              <input type="text" [(ngModel)]="statusUpdate.location" placeholder="e.g. Suez Canal / Terminal Gate 3" class="form-control" />
            </div>

            <div class="form-group mt-3">
              <label class="form-label">Operational Remarks / Log</label>
              <textarea [(ngModel)]="statusUpdate.remarks" placeholder="Notes on customs clearance, weather, departure..." class="form-control" rows="3"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button (click)="closeStatusModal()" class="btn btn-secondary">Cancel</button>
            <button (click)="submitStatusUpdate()" class="btn btn-primary" [disabled]="submittingStatus">
              <span *ngIf="submittingStatus" class="spinner-sm"></span>
              Confirm Transition
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Retrieving shipment record...</p>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
    }

    .back-link {
      font-size: 0.85rem;
      color: var(--accent-blue);
      text-decoration: none;
      font-weight: 500;
      display: inline-block;
      margin-bottom: 0.5rem;
    }

    .title-with-badge {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .page-title {
      font-size: 1.6rem;
      font-weight: 700;
      color: var(--primary-navy);
      font-family: 'JetBrains Mono', monospace;
    }

    .page-subtitle {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }

    .actions {
      display: flex;
      gap: 0.75rem;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
      gap: 1.5rem;
    }

    .card-title {
      font-size: 1.15rem;
      font-weight: 600;
      color: var(--primary-navy);
    }

    .card-subtitle {
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .detail-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
      padding-bottom: 0.6rem;
      border-bottom: 1px solid var(--border-subtle);
      font-size: 0.875rem;
    }

    .item-label {
      color: var(--text-muted);
    }

    .font-semibold {
      font-weight: 600;
    }

    .mt-3 { margin-top: 0.75rem; }
    .mt-4 { margin-top: 1rem; }
    .mt-6 { margin-top: 1.5rem; }

    /* Timeline */
    .timeline {
      display: flex;
      flex-direction: column;
    }

    .timeline-item {
      display: flex;
      position: relative;
    }

    .timeline-marker {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-right: 1.25rem;
    }

    .marker-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--border-subtle);
      border: 3px solid white;
      box-shadow: 0 0 0 2px var(--border-subtle);
      z-index: 2;
    }

    .timeline-item.latest .marker-dot {
      background: var(--accent-blue);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.25);
    }

    .marker-line {
      width: 2px;
      flex: 1;
      background: var(--border-subtle);
      min-height: 50px;
    }

    .timeline-item:last-child .marker-line {
      display: none;
    }

    .timeline-content {
      padding-bottom: 1.75rem;
      flex: 1;
    }

    .timeline-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
      margin-bottom: 0.35rem;
    }

    .timeline-time {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-left: auto;
    }

    .timeline-remarks {
      font-size: 0.875rem;
      color: var(--text-primary);
      margin-top: 0.25rem;
    }

    .timeline-transition {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 0.3rem;
    }

    .prev-status {
      font-weight: 500;
    }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      width: 100%;
      max-width: 500px;
      background: white;
      border-radius: var(--radius-md);
      box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-subtle);
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.25rem;
      cursor: pointer;
      color: var(--text-muted);
    }

    .modal-body {
      padding: 1.25rem 0;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 1rem;
      border-top: 1px solid var(--border-subtle);
    }

    .modal-error {
      background: #fee2e2;
      border: 1px solid #fecaca;
      color: #b91c1c;
      padding: 0.75rem;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-label {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--secondary-navy);
      margin-bottom: 0.35rem;
    }

    .form-control {
      padding: 0.6rem 0.75rem;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      font-size: 0.875rem;
      outline: none;
    }

    .spinner {
      width: 36px;
      height: 36px;
      border: 3px solid var(--border-subtle);
      border-top-color: var(--accent-blue);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .spinner-sm {
      width: 14px;
      height: 14px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class ShipmentDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private shipmentService = inject(ShipmentService);
  private cdr = inject(ChangeDetectorRef);

  shipment: ShipmentDetail | null = null;
  loading = true;

  showStatusModal = false;
  allowedNextStatuses: string[] = [];
  statusUpdate = {
    status: '',
    location: '',
    remarks: ''
  };
  submittingStatus = false;
  modalError = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadShipment(+id);
    }
  }

  loadShipment(id: number): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.shipmentService.getShipmentById(id).subscribe({
      next: (data) => {
        this.shipment = data;
        this.computeAllowedTransitions(data.status);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        alert('Failed to load shipment details.');
        this.loading = false;
        this.cdr.markForCheck();
        console.error(err);
      }
    });
  }

  computeAllowedTransitions(currentStatus: string): void {
    if (currentStatus === 'Booked') {
      this.allowedNextStatuses = ['In Transit', 'Delayed'];
    } else if (currentStatus === 'In Transit') {
      this.allowedNextStatuses = ['Delivered', 'Delayed'];
    } else if (currentStatus === 'Delayed') {
      this.allowedNextStatuses = ['In Transit', 'Delivered'];
    } else {
      this.allowedNextStatuses = [];
    }
    this.statusUpdate.status = this.allowedNextStatuses[0] || '';
  }

  openStatusModal(): void {
    this.modalError = '';
    this.statusUpdate.location = this.shipment?.destination || '';
    this.statusUpdate.remarks = '';
    this.showStatusModal = true;
  }

  closeStatusModal(): void {
    this.showStatusModal = false;
  }

  submitStatusUpdate(): void {
    if (!this.shipment) return;
    if (!this.statusUpdate.status || !this.statusUpdate.location.trim()) {
      this.modalError = 'Status and checkpoint location are required.';
      return;
    }

    this.submittingStatus = true;
    this.modalError = '';

    this.shipmentService.updateShipmentStatus(this.shipment.id, {
      status: this.statusUpdate.status,
      location: this.statusUpdate.location.trim(),
      remarks: this.statusUpdate.remarks.trim()
    }).subscribe({
      next: (updated) => {
        this.submittingStatus = false;
        this.shipment = updated;
        this.computeAllowedTransitions(updated.status);
        this.closeStatusModal();
      },
      error: (err) => {
        this.submittingStatus = false;
        this.modalError = err.error?.message || 'Failed to update status.';
      }
    });
  }
}
