import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';
import { ShipmentDetail } from '../../models/shipment.model';

@Component({
  selector: 'app-tracking-portal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tracking-portal-page">
      <div class="tracking-hero">
        <h1 class="hero-title">Public Cargo Tracking Portal</h1>
        <p class="hero-subtitle">Enter your official CargoDesk booking number to retrieve real-time milestone checkpoints.</p>

        <div class="track-search-bar">
          <input
            type="text"
            [(ngModel)]="searchNumber"
            (keyup.enter)="onTrack()"
            placeholder="e.g. CARGO-2026-0001"
            class="track-input font-mono"
          />
          <button (click)="onTrack()" [disabled]="loading" class="btn btn-primary track-btn">
            <span *ngIf="loading" class="spinner-sm"></span>
            Track Consignment
          </button>
        </div>

        <div class="sample-hint">
          Sample bookings to test:
          <span class="sample-tag font-mono" (click)="searchWith('CARGO-2026-0001')">CARGO-2026-0001</span>
          <span class="sample-tag font-mono" (click)="searchWith('CARGO-2026-0002')">CARGO-2026-0002</span>
          <span class="sample-tag font-mono" (click)="searchWith('CARGO-2026-0003')">CARGO-2026-0003</span>
        </div>
      </div>

      <!-- Error State -->
      <div *ngIf="notFoundError" class="track-error-card card mt-6">
        <div class="error-icon">⚠️</div>
        <h3>Booking Not Found</h3>
        <p>{{ notFoundError }}</p>
        <span class="error-tip">Please check your consignment receipt and verify the booking number format (e.g. CARGO-2026-0001).</span>
      </div>

      <!-- Result Card -->
      <div *ngIf="shipment" class="card track-result-card mt-6">
        <div class="result-header">
          <div>
            <div class="badge-row">
              <span class="badge" [ngClass]="'badge-' + shipment.status.toLowerCase().replace(' ', '-')">
                {{ shipment.status }}
              </span>
              <span class="result-number font-mono">{{ shipment.bookingNumber }}</span>
            </div>
            <h2 class="consignee-title">Consignee: {{ shipment.customerName }}</h2>
          </div>
          <div class="container-badge font-mono">
            Container: {{ shipment.containerNumber }} ({{ shipment.containerType }})
          </div>
        </div>

        <div class="route-overview-grid mt-4">
          <div class="route-step">
            <span class="step-label">Port of Origin</span>
            <div class="step-val">{{ shipment.origin }}</div>
          </div>
          <div class="route-indicator">
            <div class="indicator-line"></div>
            <span class="ship-icon">🚢</span>
          </div>
          <div class="route-step">
            <span class="step-label">Port of Destination</span>
            <div class="step-val">{{ shipment.destination }}</div>
          </div>
          <div class="route-step eta-step">
            <span class="step-label">Estimated Delivery (ETA)</span>
            <div class="step-val font-mono">{{ shipment.estimatedDeliveryDate | date:'mediumDate' }}</div>
          </div>
        </div>

        <!-- Milestones timeline -->
        <div class="timeline-section mt-6">
          <h3 class="section-title">Milestone Journey & Checkpoint Scans</h3>
          <div class="timeline mt-4">
            <div *ngFor="let h of shipment.trackingHistories; let first = first" class="timeline-item" [class.latest]="first">
              <div class="timeline-marker">
                <div class="marker-dot"></div>
                <div class="marker-line"></div>
              </div>
              <div class="timeline-content">
                <div class="timeline-top">
                  <span class="badge" [ngClass]="'badge-' + h.newStatus.toLowerCase().replace(' ', '-')">
                    {{ h.newStatus }}
                  </span>
                  <span class="loc-text font-semibold">📍 {{ h.location }}</span>
                  <span class="timestamp">{{ h.updatedAt | date:'medium' }}</span>
                </div>
                <p class="remarks-text">{{ h.remarks }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tracking-hero {
      text-align: center;
      max-width: 680px;
      margin: 0 auto;
      padding: 1rem 0;
    }

    .hero-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: var(--primary-navy);
      letter-spacing: -0.02em;
    }

    .hero-subtitle {
      font-size: 0.95rem;
      color: var(--text-muted);
      margin-top: 0.5rem;
    }

    .track-search-bar {
      display: flex;
      gap: 0.5rem;
      margin-top: 1.5rem;
      background: white;
      padding: 0.4rem;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-md);
      border: 1px solid var(--border-subtle);
    }

    .track-input {
      flex: 1;
      border: none;
      padding: 0.75rem 1rem;
      font-size: 1rem;
      outline: none;
    }

    .track-btn {
      padding: 0.75rem 1.5rem;
      font-size: 0.95rem;
    }

    .sample-hint {
      margin-top: 1rem;
      font-size: 0.8rem;
      color: var(--text-muted);
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .sample-tag {
      background: #e2e8f0;
      color: var(--secondary-navy);
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.75rem;
    }

    .sample-tag:hover {
      background: #cbd5e1;
    }

    .track-error-card {
      max-width: 720px;
      margin: 2rem auto;
      text-align: center;
      padding: 2.5rem;
      border-color: #fecaca;
      background: #fffafa;
    }

    .error-icon {
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }

    .error-tip {
      display: block;
      margin-top: 0.5rem;
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .track-result-card {
      max-width: 860px;
      margin: 2rem auto;
    }

    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 1.25rem;
    }

    .badge-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .result-number {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--primary-navy);
    }

    .consignee-title {
      font-size: 1.05rem;
      color: var(--secondary-navy);
      margin-top: 0.5rem;
    }

    .container-badge {
      background: #f1f5f9;
      padding: 0.4rem 0.75rem;
      border-radius: var(--radius-sm);
      font-size: 0.8rem;
      font-weight: 600;
    }

    .route-overview-grid {
      display: grid;
      grid-template-columns: 1fr auto 1fr 1fr;
      align-items: center;
      gap: 1.5rem;
      padding: 1.25rem;
      background: #f8fafc;
      border-radius: var(--radius-sm);
    }

    .route-step {
      display: flex;
      flex-direction: column;
    }

    .step-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 600;
    }

    .step-val {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--primary-navy);
      margin-top: 0.2rem;
    }

    .route-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;
      color: var(--accent-blue);
    }

    .ship-icon {
      font-size: 1.25rem;
    }

    .eta-step {
      text-align: right;
    }

    .section-title {
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--primary-navy);
    }

    .mt-4 { margin-top: 1rem; }
    .mt-6 { margin-top: 1.5rem; }

    /* Timeline styles */
    .timeline {
      display: flex;
      flex-direction: column;
    }

    .timeline-item {
      display: flex;
    }

    .timeline-marker {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-right: 1.25rem;
    }

    .marker-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--border-subtle);
      border: 2px solid white;
      box-shadow: 0 0 0 2px var(--border-subtle);
    }

    .timeline-item.latest .marker-dot {
      background: var(--accent-blue);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.25);
    }

    .marker-line {
      width: 2px;
      flex: 1;
      background: var(--border-subtle);
      min-height: 40px;
    }

    .timeline-item:last-child .marker-line {
      display: none;
    }

    .timeline-content {
      padding-bottom: 1.5rem;
      flex: 1;
    }

    .timeline-top {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.25rem;
    }

    .timestamp {
      margin-left: auto;
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .remarks-text {
      font-size: 0.85rem;
      color: var(--text-primary);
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
export class TrackingPortalComponent {
  private shipmentService = inject(ShipmentService);
  private cdr = inject(ChangeDetectorRef);

  searchNumber = 'CARGO-2026-0001';
  shipment: ShipmentDetail | null = null;
  loading = false;
  notFoundError = '';

  searchWith(bookingNo: string): void {
    this.searchNumber = bookingNo;
    this.onTrack();
  }

  onTrack(): void {
    if (!this.searchNumber.trim()) return;

    this.loading = true;
    this.notFoundError = '';
    this.shipment = null;
    this.cdr.markForCheck();

    this.shipmentService.trackShipment(this.searchNumber).subscribe({
      next: (data) => {
        this.shipment = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 404) {
          this.notFoundError = `No active consignment matches booking reference '${this.searchNumber}'.`;
        } else {
          this.notFoundError = 'Unable to connect to tracking services. Please verify backend connectivity.';
        }
        this.cdr.markForCheck();
      }
    });
  }
}
