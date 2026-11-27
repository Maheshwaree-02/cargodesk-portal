import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';

@Component({
  selector: 'app-shipment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="shipment-form-page">
      <div class="page-header">
        <div>
          <a routerLink="/shipments" class="back-link">
            ← Back to Shipments
          </a>
          <h1 class="page-title">{{ isEditMode ? 'Edit Shipment' : 'Register New Cargo Booking' }}</h1>
          <p class="page-subtitle">
            {{ isEditMode ? 'Update maritime booking consignment details.' : 'Submit a new intermodal container booking into the freight system.' }}
          </p>
        </div>
      </div>

      <!-- Error notification -->
      <div *ngIf="errorMessage" class="error-banner">
        <span>{{ errorMessage }}</span>
      </div>

      <div class="form-container card">
        <form [formGroup]="shipmentForm" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <!-- Customer Name -->
            <div class="form-group">
              <label for="customerName" class="form-label">
                Customer / Consignor Name <span class="required">*</span>
              </label>
              <input
                id="customerName"
                type="text"
                formControlName="customerName"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('customerName')"
                placeholder="e.g. Apex Maritime Logistics Ltd"
              />
              <div *ngIf="isFieldInvalid('customerName')" class="invalid-feedback">
                Customer name is required (min 2 characters).
              </div>
            </div>

            <!-- Customer Email -->
            <div class="form-group">
              <label for="customerEmail" class="form-label">
                Customer Email Address <span class="required">*</span>
              </label>
              <input
                id="customerEmail"
                type="email"
                formControlName="customerEmail"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('customerEmail')"
                placeholder="ops@client.com"
              />
              <div *ngIf="isFieldInvalid('customerEmail')" class="invalid-feedback">
                A valid email address is required.
              </div>
            </div>

            <!-- Origin -->
            <div class="form-group">
              <label for="origin" class="form-label">
                Port / Location of Origin <span class="required">*</span>
              </label>
              <input
                id="origin"
                type="text"
                formControlName="origin"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('origin')"
                placeholder="e.g. Port of Singapore (SGSIN)"
              />
              <div *ngIf="isFieldInvalid('origin')" class="invalid-feedback">
                Origin port or city is required.
              </div>
            </div>

            <!-- Destination -->
            <div class="form-group">
              <label for="destination" class="form-label">
                Port / Destination Location <span class="required">*</span>
              </label>
              <input
                id="destination"
                type="text"
                formControlName="destination"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('destination')"
                placeholder="e.g. Port of Rotterdam (NLRTM)"
              />
              <div *ngIf="isFieldInvalid('destination')" class="invalid-feedback">
                Destination port or city is required.
              </div>
            </div>

            <!-- Container Number -->
            <div class="form-group">
              <label for="containerNumber" class="form-label">
                Container Number (ISO 6346) <span class="required">*</span>
              </label>
              <input
                id="containerNumber"
                type="text"
                formControlName="containerNumber"
                class="form-control font-mono"
                [class.is-invalid]="isFieldInvalid('containerNumber')"
                placeholder="e.g. MSCU1234567"
                maxlength="11"
              />
              <div class="field-hint">Format: 4 letters followed by 7 digits (e.g. MSCU1234567)</div>
              <div *ngIf="isFieldInvalid('containerNumber')" class="invalid-feedback">
                Container number must match standard format (e.g. MSCU1234567).
              </div>
            </div>

            <!-- Container Type -->
            <div class="form-group">
              <label for="containerType" class="form-label">
                Container Type <span class="required">*</span>
              </label>
              <select id="containerType" formControlName="containerType" class="form-control">
                <option value="20FT">20FT Standard Dry (20' x 8' x 8'6")</option>
                <option value="40FT">40FT Standard High-Cube (40' x 8' x 9'6")</option>
              </select>
            </div>

            <!-- Estimated Delivery Date -->
            <div class="form-group">
              <label for="estimatedDeliveryDate" class="form-label">
                Estimated Delivery Date (ETA) <span class="required">*</span>
              </label>
              <input
                id="estimatedDeliveryDate"
                type="date"
                formControlName="estimatedDeliveryDate"
                class="form-control"
                [class.is-invalid]="isFieldInvalid('estimatedDeliveryDate')"
              />
              <div *ngIf="isFieldInvalid('estimatedDeliveryDate')" class="invalid-feedback">
                Estimated delivery date is required.
              </div>
            </div>

            <!-- Initial Status (Create Mode only) -->
            <div *ngIf="!isEditMode" class="form-group">
              <label for="status" class="form-label">Initial Booking Status</label>
              <select id="status" formControlName="status" class="form-control">
                <option value="Booked">Booked (Initial Order)</option>
                <option value="In Transit">In Transit (Active on Sea)</option>
              </select>
            </div>
          </div>

          <div class="form-actions">
            <a routerLink="/shipments" class="btn btn-secondary">Cancel</a>
            <button type="submit" [disabled]="submitting" class="btn btn-primary">
              <span *ngIf="submitting" class="spinner-sm"></span>
              {{ isEditMode ? 'Save Changes' : 'Confirm & Create Booking' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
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

    .back-link:hover {
      text-decoration: underline;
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

    .form-container {
      max-width: 860px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-label {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--secondary-navy);
      margin-bottom: 0.4rem;
    }

    .required {
      color: #ef4444;
    }

    .form-control {
      padding: 0.65rem 0.85rem;
      font-size: 0.875rem;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      outline: none;
      transition: all 0.15s ease;
      background: white;
    }

    .form-control:focus {
      border-color: var(--accent-blue);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    .form-control.is-invalid {
      border-color: #ef4444;
      background-color: #fffaf0;
    }

    .invalid-feedback {
      font-size: 0.75rem;
      color: #ef4444;
      margin-top: 0.35rem;
    }

    .field-hint {
      font-size: 0.7rem;
      color: var(--text-muted);
      margin-top: 0.35rem;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border-subtle);
    }

    .error-banner {
      background: #fee2e2;
      border: 1px solid #fecaca;
      color: #991b1b;
      padding: 0.85rem 1rem;
      border-radius: var(--radius-sm);
      margin-bottom: 1.5rem;
      max-width: 860px;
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
export class ShipmentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private shipmentService = inject(ShipmentService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  shipmentForm!: FormGroup;
  isEditMode = false;
  shipmentId: number | null = null;
  submitting = false;
  errorMessage = '';

  ngOnInit(): void {
    this.initForm();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.shipmentId = +idParam;
      this.loadShipmentData(this.shipmentId);
    }
  }

  private initForm(): void {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 14);
    const dateFormatted = defaultDate.toISOString().split('T')[0];

    this.shipmentForm = this.fb.group({
      customerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
      customerEmail: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      origin: ['', [Validators.required, Validators.maxLength(100)]],
      destination: ['', [Validators.required, Validators.maxLength(100)]],
      containerNumber: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{4}[0-9]{7}$/)]],
      containerType: ['20FT', Validators.required],
      estimatedDeliveryDate: [dateFormatted, Validators.required],
      status: ['Booked']
    });
  }

  private loadShipmentData(id: number): void {
    this.shipmentService.getShipmentById(id).subscribe({
      next: (s) => {
        const dateStr = s.estimatedDeliveryDate ? s.estimatedDeliveryDate.split('T')[0] : '';
        this.shipmentForm.patchValue({
          customerName: s.customerName,
          customerEmail: s.customerEmail,
          origin: s.origin,
          destination: s.destination,
          containerNumber: s.containerNumber,
          containerType: s.containerType,
          estimatedDeliveryDate: dateStr,
          status: s.status
        });
      },
      error: (err) => {
        this.errorMessage = 'Failed to load existing shipment data.';
        console.error(err);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.shipmentForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.shipmentForm.invalid) {
      this.shipmentForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    const formVal = this.shipmentForm.value;

    if (this.isEditMode && this.shipmentId) {
      this.shipmentService.updateShipment(this.shipmentId, {
        customerName: formVal.customerName,
        customerEmail: formVal.customerEmail,
        origin: formVal.origin,
        destination: formVal.destination,
        containerNumber: formVal.containerNumber.toUpperCase(),
        containerType: formVal.containerType,
        estimatedDeliveryDate: formVal.estimatedDeliveryDate
      }).subscribe({
        next: (res) => {
          this.submitting = false;
          this.router.navigate(['/shipments', res.id]);
        },
        error: (err) => {
          this.submitting = false;
          this.errorMessage = err.error?.message || 'Failed to update shipment.';
        }
      });
    } else {
      this.shipmentService.createShipment({
        customerName: formVal.customerName,
        customerEmail: formVal.customerEmail,
        origin: formVal.origin,
        destination: formVal.destination,
        containerNumber: formVal.containerNumber.toUpperCase(),
        containerType: formVal.containerType,
        estimatedDeliveryDate: formVal.estimatedDeliveryDate,
        status: formVal.status
      }).subscribe({
        next: (res) => {
          this.submitting = false;
          this.router.navigate(['/shipments', res.id]);
        },
        error: (err) => {
          this.submitting = false;
          this.errorMessage = err.error?.message || 'Failed to create shipment.';
        }
      });
    }
  }
}
