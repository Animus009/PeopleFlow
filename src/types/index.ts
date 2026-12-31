export type EmploymentType = "Full-time" | "Part-time" | "Contract" | "Intern";

export type EmploymentStatus = "Active" | "On Leave" | "Probation" | "Terminated";

export interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  jobTitle: string;
  departmentId: string;
  employmentType: EmploymentType;
  joiningDate: string; // YYYY-MM-DD
  dateOfBirth: string; // YYYY-MM-DD
  country: string;
  workLocation: string;
  status: EmploymentStatus;
  shiftId?: string;
  avatarColor: string;
  manager?: string;
  bio?: string;
}

export type AccentColor = "purple" | "blue" | "teal" | "coral" | "amber" | "emerald";

export interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  leadName: string;
  location: string;
  accent: AccentColor;
  createdAt: string;
}

export type AttendanceStatus = "Present" | "Absent" | "Late" | "On Leave" | "Half Day";

export interface AttendanceRecord {
  id: string;
  employeeId: string; // references Employee.id
  date: string; // YYYY-MM-DD
  checkIn?: string; // HH:mm
  checkOut?: string; // HH:mm
  status: AttendanceStatus;
  workMode: "Office" | "Remote" | "Hybrid";
  hoursWorked: number;
  notes?: string;
}

export interface LeaveType {
  id: string;
  name: string;
  code: string;
  daysPerYear: number;
  paid: boolean;
  accent: AccentColor;
  description: string;
}

export type LeaveStatus = "Pending" | "Approved" | "Rejected";

export interface LeaveRequest {
  id: string;
  employeeId: string; // references Employee.id
  leaveTypeId: string; // references LeaveType.id
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedOn: string; // YYYY-MM-DD
  reviewedBy?: string;
  reviewNote?: string;
}

export interface Shift {
  id: string;
  name: string;
  code: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  timezone: string;
  workDays: string[];
  breakMinutes: number;
  graceMinutes: number;
  accent: AccentColor;
  description: string;
}

export type HolidayType = "Public" | "Company" | "Optional";

export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  country: string;
  type: HolidayType;
  description: string;
}

export type DocumentCategory =
  | "Policy"
  | "Contract"
  | "Handbook"
  | "Tax Form"
  | "Onboarding"
  | "Certificate";

export interface HRDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: string;
  mimeType: string;
  uploadedBy: string;
  uploadedAt: string; // YYYY-MM-DD
  employeeId?: string; // optional employee association
  departmentId?: string; // optional department association
  description: string;
  visibility: "Company-wide" | "HR Only" | "Department" | "Employee";
}

export interface ActivityItem {
  id: string;
  type: "employee" | "leave" | "department" | "attendance" | "shift" | "holiday" | "document" | "settings";
  action: string;
  actor: string;
  target: string;
  timestamp: string; // ISO string
  accent: AccentColor;
}

export interface WorkspaceSettings {
  companyName: string;
  tagline: string;
  supportEmail: string;
  website: string;
  headquarters: string;
  defaultTimezone: string;
  workWeekStart: "Monday" | "Sunday";
  dateFormat: "MMM DD, YYYY" | "YYYY-MM-DD" | "DD/MM/YYYY";
  workingHoursPerDay: number;
  emailNotifications: boolean;
  leaveAlertNotifications: boolean;
  attendanceAlerts: boolean;
  birthdayReminders: boolean;
  compactMode: boolean;
}

export interface PeopleFlowStore {
  employees: Employee[];
  departments: Department[];
  attendance: AttendanceRecord[];
  leaveTypes: LeaveType[];
  leaveRequests: LeaveRequest[];
  shifts: Shift[];
  holidays: Holiday[];
  documents: HRDocument[];
  activities: ActivityItem[];
  settings: WorkspaceSettings;
  lastUpdated: string;
}
