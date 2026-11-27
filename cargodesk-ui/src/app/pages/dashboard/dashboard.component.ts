import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';
import { DashboardStats } from '../../models/shipment.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Operations Dashboard</h1>
          <p class="page-subtitle">Real-time status overview of active maritime and intermodal shipments.</p>
        </div>
        <div class="actions">
          <a routerLink="/shipments/new" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Book New Shipment
          </a>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Retrieving operational logistics metrics...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="errorMessage" class="error-banner">
        <span>{{ errorMessage }}</span>
        <button (click)="loadStats()" class="btn btn-sm btn-secondary">Retry</button>
      </div>

      <!-- Stats Grid -->
      <div *ngIf="!loading && stats" class="stats-grid">
        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Total Shipments</span>
            <div class="stat-icon total-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="1" y="3" width="15" height="13"/>
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                <circle cx="5.5" cy="18.5" r="2.5"/>
                <circle cx="18.5" cy="18.5" r="2.5"/>
              </svg>
            </div>
          </div>
          <div class="stat-value">{{ stats.totalShipments }}</div>
          <div class="stat-footer">Cumulative recorded bookings</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Booked (Pending)</span>
            <div class="stat-icon booked-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
          </div>
          <div class="stat-value">{{ stats.bookedShipments }}</div>
          <div class="stat-footer">Awaiting port gate-in & departure</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">In Transit</span>
            <div class="stat-icon transit-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M2 17h20M2 12h20M2 7h20"/>
              </svg>
            </div>
          </div>
          <div class="stat-value">{{ stats.inTransitShipments }}</div>
          <div class="stat-footer">Active vessels at sea</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Delivered</span>
            <div class="stat-icon delivered-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
          </div>
          <div class="stat-value">{{ stats.deliveredShipments }}</div>
          <div class="stat-footer">Consignee accepted</div>
        </div>
      </div>

      <!-- Recent Shipments Table -->
      <div *ngIf="!loading && stats" class="card mt-6">
        <div class="card-header-flex">
          <div>
            <h2 class="card-title">Recent Shipments</h2>
            <p class="card-subtitle">Latest cargo orders registered across international corridors.</p>
          </div>
          <a routerLink="/shipments" class="btn btn-secondary btn-sm">View All Shipments</a>
        </div>

        <div class="data-table-wrapper mt-4">
          <table class="data-table">
            <thead>
              <tr>
                <th>Booking #</th>
                <th>Customer</th>
                <th>Route (Origin → Destination)</th>
                <th>Container</th>
                <th>Status</th>
                <th>Est. Delivery</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of stats.recentShipments">
                <td class="font-mono" style="font-weight: 600; color: var(--accent-blue);">
                  <a [routerLink]="['/shipments', s.id]" class="table-link">{{ s.bookingNumber }}</a>
                </td>
                <td>
                  <div style="font-weight: 500;">{{ s.customerName }}</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">{{ s.customerEmail }}</div>
                </td>
                <td>
                  <span class="route-origin">{{ s.origin }}</span>
                  <span class="route-arrow"> → </span>
                  <span class="route-dest">{{ s.destination }}</span>
                </td>
                <td>
                  <span class="font-mono">{{ s.containerNumber }}</span>
                  <span class="type-tag">({{ s.containerType }})</span>
                </td>
                <td>
                  <span class="badge" [ngClass]="'badge-' + s.status.toLowerCase().replace(' ', '-')">
                    {{ s.status }}
                  </span>
                </td>
                <td>{{ s.estimatedDeliveryDate | date:'mediumDate' }}</td>
                <td style="text-align: right;">
                  <a [routerLink]="['/shipments', s.id]" class="btn btn-secondary btn-sm">View</a>
                </td>
              </tr>
              <tr *ngIf="stats.recentShipments.length === 0">
                <td colspan="7" class="empty-state-cell">No shipments recorded in the database yet.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
    }

    .page-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-navy);
      letter-spacing: -0.02em;
    }

    .page-subtitle {
      font-size: 0.875rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 1.25rem;
    }

    .stat-card {
      background: white;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      padding: 1.25rem;
      box-shadow: var(--shadow-sm);
    }

    .stat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .stat-label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .stat-icon {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .total-icon { background: #eff6ff; color: #2563eb; }
    .booked-icon { background: #f0fdf4; color: #16a34a; }
    .transit-icon { background: #fefce8; color: #ca8a04; }
    .delivered-icon { background: #ecfdf5; color: #059669; }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: var(--primary-navy);
      line-height: 1;
      margin-bottom: 0.5rem;
    }

    .stat-footer {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .mt-6 {
      margin-top: 2rem;
    }

    .mt-4 {
      margin-top: 1rem;
    }

    .card-header-flex {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .card-title {
      font-size: 1.15rem;
      font-weight: 600;
      color: var(--primary-navy);
    }

    .card-subtitle {
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .route-arrow {
      color: var(--text-muted);
      font-weight: bold;
      padding: 0 0.25rem;
    }

    .type-tag {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-left: 0.25rem;
    }

    .table-link {
      color: var(--accent-blue);
      text-decoration: none;
    }

    .table-link:hover {
      text-decoration: underline;
    }

    .loading-state {
      padding: 3rem;
      text-align: center;
      color: var(--text-muted);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .spinner {
      width: 36px;
      height: 36px;
      border: 3px solid var(--border-subtle);
      border-top-color: var(--accent-blue);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .error-banner {
      background: #fee2e2;
      border: 1px solid #fecaca;
      color: #991b1b;
      padding: 1rem;
      border-radius: var(--radius-sm);
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .empty-state-cell {
      text-align: center;
      padding: 2.5rem !important;
      color: var(--text-muted);
    }
  `]
})
export class DashboardComponent implements OnInit {
  private shipmentService = inject(ShipmentService);
  private cdr = inject(ChangeDetectorRef);

  stats: DashboardStats | null = null;
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.shipmentService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load dashboard metrics from backend. Ensure API is running at http://localhost:5001.';
        this.loading = false;
        this.cdr.markForCheck();
        console.error(err);
      }
    });
  }
}
