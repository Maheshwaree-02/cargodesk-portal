# CargoDesk – Shipment Booking & Tracking Portal

A lightweight, enterprise-grade logistics and Non-Vessel Operating Common Carrier (NVOCC) operations portal designed for container booking, route consignment management, and live milestone tracking.

Built with **Angular 20 Standalone Components**, **ASP.NET Core Web API**, **Entity Framework Core**, and **Microsoft SQL Server**.

---

## 🏗️ Architecture & Technology Stack

```
+-------------------------------------------------------------+
|                     Angular 20 SPA                          |
|  (Standalone Components, Reactive Forms, Router, RxJS)       |
+------------------------------+------------------------------+
                               | HTTP REST (JSON / CORS)
                               v
+-------------------------------------------------------------+
|                 ASP.NET Core 8 Web API                      |
|  Controllers  |  Global Exception Middleware  |  Swagger UI |
+------------------------------+------------------------------+
                               | Dependency Injection
                               v
+-------------------------------------------------------------+
|                      CargoDesk.Core                         |
|   ShipmentService  |  DTOs  |  Custom Business Exceptions   |
+------------------------------+------------------------------+
                               | EF Core 8 (ORM / Migrations)
                               v
+-------------------------------------------------------------+
|                Microsoft SQL Server / In-Memory             |
|       Shipments (1) <----> (N) TrackingHistories            |
+-------------------------------------------------------------+
```

### Backend:
- **Framework**: C# / .NET 8 (LTS) ASP.NET Core Web API
- **Data Access**: Entity Framework Core 8 (`Microsoft.EntityFrameworkCore.SqlServer`, `Microsoft.EntityFrameworkCore.Design`, `Microsoft.EntityFrameworkCore.InMemory`)
- **API Spec**: OpenAPI / Swagger (`Swashbuckle.AspNetCore`)
- **Testing**: xUnit, In-Memory DB Provider, Fluent Assertions

### Frontend:
- **Framework**: Angular 20 (Standalone Components, Signals/Zone-coalescing)
- **Styling**: Responsive CSS3 enterprise design system (palette: Navy `#0f172a`, Slate `#f8fafc`, Blue `#2563eb`)
- **Forms**: Angular Reactive Forms (`FormGroup`, `FormControl`, custom validators)
- **Routing**: Angular Router with component parameter binding

---

## 🗄️ Relational Database Design

### 1. `Shipments` Table
| Column | Type | Constraints | Description |
|---|---|---|---|
| `Id` | `int` | Primary Key, Identity | Unique shipment identifier |
| `BookingNumber` | `nvarchar(30)` | Unique Index, Required | Generated sequence (e.g. `CARGO-2026-0001`) |
| `CustomerName` | `nvarchar(150)` | Required | Consignor / Client commercial name |
| `CustomerEmail` | `nvarchar(150)` | Required, Email | Consignor contact email |
| `Origin` | `nvarchar(100)` | Required | Origin port / container freight station |
| `Destination` | `nvarchar(100)` | Required | Final discharge port / CFS |
| `ContainerNumber` | `nvarchar(20)` | Indexed, Required | ISO 6346 unit number (e.g. `MSCU1234567`) |
| `ContainerType` | `nvarchar(20)` | Required | `20FT` or `40FT` standard intermodal |
| `Status` | `nvarchar(30)` | Indexed, Required | `Booked`, `In Transit`, `Delivered`, `Delayed` |
| `EstimatedDeliveryDate` | `datetime2` | Required | Projected consignment arrival (ETA) |
| `CreatedAt` | `datetime2` | Required | UTC timestamp of booking creation |
| `UpdatedAt` | `datetime2` | Nullable | UTC timestamp of latest consignment modification |

### 2. `TrackingHistories` Table
| Column | Type | Constraints | Description |
|---|---|---|---|
| `Id` | `int` | Primary Key, Identity | Unique history audit record ID |
| `ShipmentId` | `int` | Foreign Key (Cascade) | Links directly to `Shipments.Id` |
| `PreviousStatus`| `nvarchar(30)` | Nullable | State prior to transition |
| `NewStatus` | `nvarchar(30)` | Required | Transitioned state |
| `Location` | `nvarchar(100)` | Required | Geographic port / sea checkpoint |
| `Remarks` | `nvarchar(500)` | Nullable | Manifest / operational scan log |
| `UpdatedAt` | `datetime2` | Indexed, Required | Checkpoint timestamp |

---

## 🚀 Step-by-Step Setup & Running Locally

### Prerequisites
1. **.NET 8.0 SDK** (Installed or via `~/.dotnet`)
2. **Node.js** (v18+ or v20+) and **npm**
3. **Angular CLI** (`npm install -g @angular/cli`)
4. Optional: **Docker** or a local **Microsoft SQL Server** instance.

---

### Step 1: Run the Backend API

1. Navigate to the backend directory:
   ```bash
   cd CargoDesk.Api
   ```
2. By default, the application runs in `Development` mode which uses an ultra-fast, zero-dependency **In-Memory SQL Store** with realistic maritime seed data (`CARGO-2026-0001` through `CARGO-2026-0004`).
3. To point to an actual **Microsoft SQL Server**:
   Update `CargoDesk.Api/appsettings.json`:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=localhost,1433;Database=CargoDeskDb;User Id=sa;Password=YourPassword123!;TrustServerCertificate=True;Encrypt=False;"
     }
   }
   ```
   Apply EF Core migrations directly:
   ```bash
   dotnet ef database update --project ../CargoDesk.Core --startup-project .
   ```
   *(Or execute the generated raw SQL script `migrations.sql` in SSMS / Azure Data Studio).*

4. Run the API:
   ```bash
   dotnet run --urls="http://127.0.0.1:5001"
   ```
   - **Swagger API Docs**: `http://localhost:5001/swagger`
   - **API Base URL**: `http://localhost:5001/api`

---

### Step 2: Run the Angular Frontend

1. Open a new terminal and navigate to the UI directory:
   ```bash
   cd cargodesk-ui
   ```
2. Install dependencies (if not already done):
   ```bash
   npm install
   ```
3. Start the Angular development server:
   ```bash
   npm start
   # or: ng serve --port 4200 --open
   ```
4. Access the web portal in your browser:
   **`http://localhost:4200`**

---

## 🧪 Comprehensive Testing Guide

### 1. Automated Unit & Integration Tests (xUnit)
Run the automated test suite in the backend:
```bash
cd CargoDesk.Tests
dotnet test --logger "console;verbosity=detailed"
```

**Test Coverage Highlights:**
- `CreateShipment_WithValidData_ReturnsShipmentWithGeneratedBookingNumberAndTrackingHistory`: Validates sequence generation and initial audit log insertion.
- `CreateShipment_WithActiveDuplicateContainer_ThrowsConflictException`: Ensures no two active bookings share the same container.
- `UpdateShipmentStatus_WithValidTransition_UpdatesStatusAndAddsHistory`: Verifies state progression and history chain.
- `UpdateShipmentStatus_WithInvalidTransition_ThrowsBusinessRuleException`: Rejects illegal status skips (e.g. `Booked` straight to `Delivered`).
- `UpdateShipmentStatus_FromDeliveredToAny_ThrowsBusinessRuleException`: Terminal state immutability enforcement.
- `GetShipmentByBookingNumber_WithInvalidBookingNumber_ThrowsNotFoundException`: Graceful 404 handling.
- `GetDashboardStats_CalculatesRealDbCountsAccurately`: Ensures live DB aggregation without mock stats.

---

### 2. Manual End-to-End Testing Workflows

#### Test Scenario A: Dashboard Live Statistics
1. Navigate to `http://localhost:4200/dashboard`.
2. Verify initial metrics: Total Shipments, Booked, In Transit, Delivered, and Delayed.
3. Observe the Recent Shipments list showing international corridors (Singapore, Rotterdam, Hamburg, NY, Shanghai, LA).

#### Test Scenario B: Create a Shipment & Duplicate Container Collision
1. Click **Create Shipment** (or navigate to `/shipments/new`).
2. Fill in:
   - **Customer**: `Pacific Trade Logistics`
   - **Email**: `ops@pacifictrade.com`
   - **Origin**: `Port of Seattle (USSEA)`
   - **Destination**: `Port of Tokyo (JPTYO)`
   - **Container Number**: `MSCU4589201` *(Notice this container is already active on CARGO-2026-0001)*.
   - **Container Type**: `40FT`
   - **ETA**: Select any future date.
3. Click **Confirm & Create Booking**.
4. **Expected Result**: Backend returns **HTTP 409 Conflict** and UI displays:
   > *"Container 'MSCU4589201' is currently assigned to another active (undelivered) shipment."*
5. Change Container Number to an unassigned unit: `TGHU9988776`.
6. Click submit.
7. **Expected Result**: Shipment is created with auto-generated Booking Number (e.g. `CARGO-2026-0005`), initial tracking history checkpoint is logged, and you are routed to the details page.

#### Test Scenario C: Status Transition Validation
1. From the shipment detail page, click **Update Status**.
2. Notice the allowed next statuses adhere to strict business rules:
   - From `Booked` -> Allowed: `In Transit`, `Delayed`.
   - From `In Transit` -> Allowed: `Delivered`, `Delayed`.
   - From `Delivered` -> Terminal (modal disabled).
3. Select `In Transit`, Location `Pacific Ocean Checkpoint Alpha`, Remarks `Vessel underway`.
4. Click **Confirm Transition**.
5. **Expected Result**: The status badge updates immediately to `In Transit` (yellow badge) and a new milestone dot appears in the chronological tracking history.

#### Test Scenario D: Public Tracking Interface
1. Navigate to `/track`.
2. Search for `CARGO-2026-0001` or any newly created booking.
3. **Expected Result**: Visual route indicator, container details, current status badge, and full chronological milestone timeline appear.
4. Search for a non-existent booking: `CARGO-9999-9999`.
5. **Expected Result**: Displays an error card: *"No active consignment matches booking reference 'CARGO-9999-9999'."*

#### Test Scenario E: Search & Filtering
1. Navigate to `/shipments`.
2. In the search box, type `Singapore` or a container number like `MAEU`. The table filters in real-time.
3. Select status filter: `Delivered` -> Table only displays completed shipments.

---

## 📡 REST API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/stats` | Aggregated operational metrics & recent orders |
| `GET` | `/api/shipments?search={q}&status={s}` | Query shipments with search and status filtering |
| `GET` | `/api/shipments/{id}` | Detailed consignment record with audit history |
| `GET` | `/api/shipments/track/{bookingNumber}` | Public tracking endpoint by booking number |
| `POST` | `/api/shipments` | Register a new shipment with container validation |
| `PUT` | `/api/shipments/{id}` | Update customer or consignment route details |
| `PUT` | `/api/shipments/{id}/status` | Transition status and append tracking history |
| `GET` | `/api/shipments/{id}/history` | Retrieve chronological tracking checkpoints |
| `DELETE` | `/api/shipments/{id}` | Delete shipment record and cascade histories |

---

## 👨‍💻 Key Interview Talking Points (Fresher Developer)
- **Domain Modeling**: Explained NVOCC container operations, avoiding container collisions during transit, and modeling parent-child relationships (`Shipment` 1:N `TrackingHistory`).
- **Data Integrity**: Enforced ISO 6346 container number patterns and state transition state machines (`Booked` -> `In Transit` -> `Delivered`).
- **Clean Architecture**: Separated Core business entities, DTOs, and Interfaces from presentation Controllers and UI components.
- **Async & Performance**: Utilized async EF Core database methods (`ToListAsync`, `FirstOrDefaultAsync`, `AnyAsync`) and `AsNoTracking()` for fast read operations.
