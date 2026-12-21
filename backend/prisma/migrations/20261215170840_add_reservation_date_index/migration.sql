-- CreateIndex
CREATE INDEX "Reservation_vehicleId_startDate_endDate_idx" ON "Reservation"("vehicleId", "startDate", "endDate");
