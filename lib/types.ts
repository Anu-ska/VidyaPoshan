// Anganwadi Food Distribution Monitoring System - Types

export type UserRole = 'admin' | 'coordinator' | 'nutritionist' | 'volunteer';
export type AlertType = 'low_stock' | 'missed_distribution' | 'attendance_anomaly' | 'fraud_detected' | 'expired_food' | 'device_anomaly';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';
export type AlertStatus = 'open' | 'acknowledged' | 'resolved';
export type StockStatus = 'adequate' | 'low' | 'critical';
export type VerificationStatus = 'verified' | 'failed' | 'manual_review' | 'pending';
export type ReportType = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual' | 'fraud_analysis' | 'custom';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  organization?: string;
  state?: string;
  district?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
}

export interface AnganwadiCenter {
  id: string;
  centerId: string;
  centerName: string;
  state: string;
  district: string;
  block?: string;
  village?: string;
  latitude?: number;
  longitude?: number;
  coordinatorId?: string;
  coordinator?: User;
  contactPerson?: string;
  phone?: string;
  targetChildren: number;
  targetPregnants: number;
  establishmentDate?: Date;
  isActive: boolean;
  createdAt: Date;
}

export interface FoodStock {
  id: string;
  centerId: string;
  itemName: string;
  quantityKg: number;
  reorderLevelKg?: number;
  status: StockStatus;
  lastRestockDate?: Date;
  expiryDate?: Date;
  costPerKg?: number;
  supplierName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyDistribution {
  id: string;
  centerId: string;
  distributionDate: Date;
  childrenPresent: number;
  pregnantPresent: number;
  foodItemsProvided: string[];
  quantityDistributedKg: number;
  nutritionistNotes?: string;
  recordedBy?: string;
  photoUrl?: string;
  gpsLatitude?: number;
  gpsLongitude?: number;
  createdAt: Date;
}

export interface Alert {
  id: string;
  centerId: string;
  alertType: AlertType;
  severity: AlertSeverity;
  title: string;
  description?: string;
  status: AlertStatus;
  anomalyScore?: number;
  assignedTo?: string;
  resolvedAt?: Date;
  createdAt: Date;
}

export interface PhotoVerification {
  id: string;
  centerId: string;
  distributionId?: string;
  photoUrl: string;
  photoTimestamp: Date;
  faceCount?: number;
  gpsLatitude?: number;
  gpsLongitude?: number;
  verificationStatus: VerificationStatus;
  faceMatchConfidence?: number;
  uploadedBy?: string;
  reviewedBy?: string;
  reviewNotes?: string;
  createdAt: Date;
}

export interface PerformanceMetrics {
  id: string;
  centerId: string;
  metricDate: Date;
  attendanceRate?: number;
  distributionConsistency?: number;
  photoVerificationRate?: number;
  foodQualityScore?: number;
  complianceScore?: number;
  fraudRiskScore?: number;
}

export interface DashboardStats {
  totalCenters: number;
  activeCenters: number;
  totalDistributions: number;
  childrenServed: number;
  pregnantWomenServed: number;
  openAlerts: number;
  criticalAlerts: number;
  lowStockItems: number;
  averageAttendanceRate: number;
  averageFraudRiskScore: number;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GeolocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: Date;
}

export interface AlertStatistics {
  totalAlerts: number;
  byType: Record<AlertType, number>;
  bySeverity: Record<AlertSeverity, number>;
  byStatus: Record<AlertStatus, number>;
  resolvedThisWeek: number;
  averageResolutionTime: number;
}

export interface CenterPerformance {
  centerId: string;
  centerName: string;
  state: string;
  district: string;
  totalDistributions: number;
  attendanceRate: number;
  fraudRiskScore: number;
  lastDistribution?: Date;
  pendingAlerts: number;
  stockStatus: 'adequate' | 'low' | 'critical';
}

export interface RegionalSummary {
  state: string;
  district?: string;
  totalCenters: number;
  activeCenters: number;
  totalChildren: number;
  totalPregnants: number;
  averageAttendance: number;
  criticalAlerts: number;
  lowStockCenters: number;
}
