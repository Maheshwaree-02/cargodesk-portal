import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ShipmentListComponent } from './pages/shipment-list/shipment-list.component';
import { ShipmentFormComponent } from './pages/shipment-form/shipment-form.component';
import { ShipmentDetailComponent } from './pages/shipment-detail/shipment-detail.component';
import { TrackingPortalComponent } from './pages/tracking-portal/tracking-portal.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'shipments', component: ShipmentListComponent },
  { path: 'shipments/new', component: ShipmentFormComponent },
  { path: 'shipments/:id', component: ShipmentDetailComponent },
  { path: 'shipments/:id/edit', component: ShipmentFormComponent },
  { path: 'track', component: TrackingPortalComponent },
  { path: '**', redirectTo: 'dashboard' }
];
