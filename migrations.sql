IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

CREATE TABLE [Shipments] (
    [Id] int NOT NULL IDENTITY,
    [BookingNumber] nvarchar(30) NOT NULL,
    [CustomerName] nvarchar(150) NOT NULL,
    [CustomerEmail] nvarchar(150) NOT NULL,
    [Origin] nvarchar(100) NOT NULL,
    [Destination] nvarchar(100) NOT NULL,
    [ContainerNumber] nvarchar(20) NOT NULL,
    [ContainerType] nvarchar(20) NOT NULL,
    [Status] nvarchar(30) NOT NULL,
    [EstimatedDeliveryDate] datetime2 NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Shipments] PRIMARY KEY ([Id])
);
GO

CREATE TABLE [TrackingHistories] (
    [Id] int NOT NULL IDENTITY,
    [ShipmentId] int NOT NULL,
    [PreviousStatus] nvarchar(30) NULL,
    [NewStatus] nvarchar(30) NOT NULL,
    [Location] nvarchar(100) NOT NULL,
    [Remarks] nvarchar(500) NULL,
    [UpdatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_TrackingHistories] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_TrackingHistories_Shipments_ShipmentId] FOREIGN KEY ([ShipmentId]) REFERENCES [Shipments] ([Id]) ON DELETE CASCADE
);
GO

CREATE UNIQUE INDEX [IX_Shipments_BookingNumber] ON [Shipments] ([BookingNumber]);
GO

CREATE INDEX [IX_Shipments_ContainerNumber] ON [Shipments] ([ContainerNumber]);
GO

CREATE INDEX [IX_Shipments_Status] ON [Shipments] ([Status]);
GO

CREATE INDEX [IX_TrackingHistories_ShipmentId] ON [TrackingHistories] ([ShipmentId]);
GO

CREATE INDEX [IX_TrackingHistories_UpdatedAt] ON [TrackingHistories] ([UpdatedAt]);
GO

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261127140512_InitialCreate', N'8.0.8');
GO

COMMIT;
GO

