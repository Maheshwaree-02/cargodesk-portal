import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ShipmentService } from '../../services/shipment.service';
import { Shipment } from '../../models/shipment.model';

@Component({
  selector: 'app-shipment-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="shipment-list-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">All Shipments</h1>
          <p class="page-subtitle">Complete registry of booking orders, maritime containers, and transport statuses.</p>
        </div>
        <div class="actions">
          <a routerLink="/shipments/new" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Create Shipment
          </a>
        </div>
      </div>

      <!-- Filters & Search Toolbar -->
      <div class="toolbar card">
        <div class="search-box">
          <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            [(ngModel)]="searchQuery"
            (ngModelChange)="onFilterChange()"
            placeholder="Search by Booking # (e.g. CARGO-2026-0001), Customer, or Container..."
            class="search-input"
          />
          <button *ngIf="searchQuery" (click)="clearSearch()" class="clear-btn">✕</button>
        </div>

        <div class="filter-group">
          <label class="filter-label">Status Filter:</label>
          <select [(ngModel)]="selectedStatus" (change)="onFilterChange()" class="select-input">
            <option value="All">All Statuses</option>
            <option value="Booked">Booked</option>
            <option value="In Transit">In Transit</option>
            <option value="Delivered">Delivered</option>
            <option value="Delayed">Delayed</option>
          </select>
        </div>
      </div>

      <!-- Error Banner -->
      <div *ngIf="errorMessage" class="error-banner mt-4">
        <span>{{ errorMessage }}</span>
        <button (click)="loadShipments()" class="btn btn-sm btn-secondary">Retry</button>
      </div>

      <!-- Table Section -->
      <div class="card mt-4">
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Booking Number</th>
                <th>Customer</th>
                <th>Origin / Port</th>
                <th>Destination / Port</th>
                <th>Container #</th>
                <th>Type</th>
                <th>Status</th>
                <th>Est. Delivery</th>
                <th style="text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of shipments">
                <td class="font-mono font-bold" style="color: var(--accent-blue);">
                  <a [routerLink]="['/shipments', s.id]" class="table-link">{{ s.bookingNumber }}</a>
                </td>
                <td>
                  <div style="font-weight: 500;">{{ s.customerName }}</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">{{ s.customerEmail }}</div>
                </td>
                <td>{{ s.origin }}</td>
                <td>{{ s.destination }}</td>
                <td>
                  <span class="font-mono font-medium">{{ s.containerNumber }}</span>
                </td>
                <td>
                  <span class="badge" style="background:#f1f5f9; color:#475569;">{{ s.containerType }}</span>
                </td>
                <td>
                  <span class="badge" [ngClass]="'badge-' + s.status.toLowerCase().replace(' ', '-')">
                    {{ s.status }}
                  </span>
                </td>
                <td>{{ s.estimatedDeliveryDate | date:'mediumDate' }}</td>
                <td style="text-align: right;">
                  <div class="table-actions">
                    <a [routerLink]="['/shipments', s.id]" class="btn btn-secondary btn-sm" title="View Details">
                      Details
                    </a>
                    <a [routerLink]="['/shipments', s.id, 'edit']" class="btn btn-secondary btn-sm" title="Edit Shipment">
                      Edit
                    </a>
                    <button (click)="confirmDelete(s)" class="btn btn-sm btn-danger-subtle" title="Delete Shipment">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>

              <!-- Loading State Row -->
              <tr *ngIf="loading">
                <td colspan="9" class="state-cell">
                  <div class="loading-inline">
                    <div class="spinner-sm"></div>
                    <span>Loading shipments registry...</span>
                  </div>
                </td>
              </tr>

              <!-- Empty State Row -->
              <tr *ngIf="!loading && shipments.length === 0">
                <td colspan="9" class="state-cell empty">
                  <p>No shipments found matching the specified search or filter criteria.</p>
                  <button *ngIf="searchQuery || selectedStatus !== 'All'" (click)="resetFilters()" class="btn btn-secondary btn-sm mt-2">
                    Reset Filters
                  </button>
                </td>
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
      margin-bottom: 1.5rem;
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

    .toolbar {
      display: flex;
      gap: 1.25rem;
      align-items: center;
      padding: 1rem 1.25rem;
      flex-wrap: wrap;
    }

    .search-box {
      flex: 1;
      min-width: 280px;
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 12px;
      color: var(--text-muted);
    }

    .search-input {
      width: 100%;
      padding: 0.6rem 2.2rem 0.6rem 2.5rem;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      font-size: 0.875rem;
      outline: none;
      transition: border-color 0.15s ease;
    }

    .search-input:focus {
      border-color: var(--accent-blue);
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
    }

    .clear-btn {
      position: absolute;
      right: 10px;
      background: none;
      border: none;
      cursor: pointer;
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    .filter-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .filter-label {
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--text-muted);
    }

    .select-input {
      padding: 0.55rem 0.85rem;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      font-size: 0.875rem;
      background: white;
      outline: none;
      color: var(--text-primary);
    }

    .table-link {
      color: var(--accent-blue);
      text-decoration: none;
    }

    .table-link:hover {
      text-decoration: underline;
    }

    .table-actions {
      display: inline-flex;
      gap: 0.35rem;
    }

    .btn-danger-subtle {
      background: #fef2f2;
      color: #b91c1c;
      border: 1px solid #fecaca;
    }

    .btn-danger-subtle:hover {
      background: #fee2e2;
    }

    .mt-4 {
      margin-top: 1rem;
    }

    .mt-2 {
      margin-top: 0.5rem;
    }

    .font-bold {
      font-weight: 600;
    }

    .state-cell {
      text-align: center;
      padding: 2.5rem !important;
      color: var(--text-muted);
    }

    .loading-inline {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }

    .spinner-sm {
      width: 20px;
      height: 20px;
      border: 2px solid var(--border-subtle);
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
      padding: 0.75rem 1rem;
      border-radius: var(--radius-sm);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  `]
})
export class ShipmentListComponent implements OnInit {
  private shipmentService = inject(ShipmentService);
  private cdr = inject(ChangeDetectorRef);

  shipments: Shipment[] = [];
  loading = true;
  errorMessage = '';

  searchQuery = '';
  selectedStatus = 'All';

  ngOnInit(): void {
    this.loadShipments();
  }

  loadShipments(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.shipmentService.getShipments(this.searchQuery, this.selectedStatus).subscribe({
      next: (data) => {
        this.shipments = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load shipments list. Please ensure the backend is running.';
        this.loading = false;
        this.cdr.markForCheck();
        console.error(err);
      }
    });
  }

  onFilterChange(): void {
    this.loadShipments();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.loadShipments();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedStatus = 'All';
    this.loadShipments();
  }

  confirmDelete(shipment: Shipment): void {
    if (confirm(`Are you sure you want to delete shipment '${shipment.bookingNumber}'? This cannot be undone.`)) {
      this.shipmentService.deleteShipment(shipment.id).subscribe({
        next: () => {
          this.loadShipments();
        },
        error: (err) => {
          alert('Failed to delete shipment: ' + (err.error?.message || err.message));
        }
      });
    }
  }
}
