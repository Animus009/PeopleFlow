import type { PeopleFlowStore, Employee, AttendanceRecord, Holiday } from "@/types";
import { getDaysOffsetISO, getTodayISO } from "@/lib/utils";

function makeUpcomingDob(year: number, daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${m}-${day}`;
}

function makePastISO(hoursAgo: number): string {
  return new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();
}

export function createSeedData(): PeopleFlowStore {
  const today = getTodayISO();

  const departments = [
    {
      id: "dept-eng",
      name: "Engineering",
      code: "ENG",
      description: "Core platform, frontend systems, cloud infrastructure, and developer tooling.",
      leadName: "Aarav Mehta",
      location: "San Francisco & Bengaluru",
      accent: "purple" as const,
      createdAt: "2023-01-15",
    },
    {
      id: "dept-des",
      name: "Product & Design",
      code: "PRD",
      description: "Product strategy, UX research, brand systems, and interface design.",
      leadName: "Clara Lindqvist",
      location: "London & Remote",
      accent: "blue" as const,
      createdAt: "2023-02-01",
    },
    {
      id: "dept-people",
      name: "People & Culture",
      code: "HR",
      description: "Talent acquisition, employee experience, L&D, and global HR operations.",
      leadName: "Maya Chen",
      location: "Singapore",
      accent: "teal" as const,
      createdAt: "2023-01-10",
    },
    {
      id: "dept-sales",
      name: "Revenue & Sales",
      code: "SLS",
      description: "Enterprise sales, solutions engineering, partnerships, and customer growth.",
      leadName: "Daniel Brooks",
      location: "New York & Toronto",
      accent: "coral" as const,
      createdAt: "2023-03-12",
    },
    {
      id: "dept-fin",
      name: "Finance & Legal",
      code: "FIN",
      description: "Financial planning, global payroll compliance, audit, and legal affairs.",
      leadName: "Nadia Al-Mansoor",
      location: "Dubai & London",
      accent: "amber" as const,
      createdAt: "2023-04-05",
    },
    {
      id: "dept-ops",
      name: "Customer Operations",
      code: "OPS",
      description: "24/7 customer support, onboarding specialists, and workplace operations.",
      leadName: "Lucas Ferreira",
      location: "Sao Paulo & Sydney",
      accent: "emerald" as const,
      createdAt: "2023-05-20",
    },
  ];

  const shifts = [
    {
      id: "shift-amer",
      name: "Americas Core",
      code: "AMER-01",
      startTime: "09:00",
      endTime: "17:30",
      timezone: "America/New_York (EST)",
      workDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      breakMinutes: 60,
      graceMinutes: 15,
      accent: "blue" as const,
      description: "Standard daytime shift for US, Canada, and LATAM teams.",
    },
    {
      id: "shift-emea",
      name: "EMEA Standard",
      code: "EMEA-01",
      startTime: "09:00",
      endTime: "17:30",
      timezone: "Europe/London (GMT)",
      workDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      breakMinutes: 60,
      graceMinutes: 15,
      accent: "purple" as const,
      description: "Primary daytime schedule covering UK, Europe, and Middle East hubs.",
    },
    {
      id: "shift-apac",
      name: "APAC Flex",
      code: "APAC-01",
      startTime: "09:30",
      endTime: "18:00",
      timezone: "Asia/Kolkata (IST)",
      workDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      breakMinutes: 45,
      graceMinutes: 20,
      accent: "teal" as const,
      description: "Flexible morning schedule for India, Singapore, Japan, and Australia.",
    },
    {
      id: "shift-support",
      name: "Global Support Night",
      code: "SUP-02",
      startTime: "14:00",
      endTime: "22:30",
      timezone: "UTC",
      workDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      breakMinutes: 45,
      graceMinutes: 10,
      accent: "coral" as const,
      description: "Overlap coverage shift for follow-the-sun customer operations.",
    },
  ];

  const employees: Employee[] = [
    {
      id: "emp-1",
      employeeId: "PF-1001",
      firstName: "Aarav",
      lastName: "Mehta",
      email: "aarav.mehta@peopleflow.demo",
      phone: "+91 98201 44120",
      jobTitle: "VP of Engineering",
      departmentId: "dept-eng",
      employmentType: "Full-time",
      joiningDate: "2023-01-18",
      dateOfBirth: makeUpcomingDob(1990, 4),
      country: "India",
      workLocation: "Bengaluru HQ",
      status: "Active",
      shiftId: "shift-apac",
      avatarColor: "from-violet-500 to-purple-600",
      manager: "Executive Team",
      bio: "Leading distributed engineering teams across three continents with a focus on resilient cloud architecture.",
    },
    {
      id: "emp-2",
      employeeId: "PF-1002",
      firstName: "Clara",
      lastName: "Lindqvist",
      email: "clara.lindqvist@peopleflow.demo",
      phone: "+44 20 7946 0192",
      jobTitle: "Head of Product Design",
      departmentId: "dept-des",
      employmentType: "Full-time",
      joiningDate: "2023-02-06",
      dateOfBirth: makeUpcomingDob(1992, 11),
      country: "United Kingdom",
      workLocation: "London Office",
      status: "Active",
      shiftId: "shift-emea",
      avatarColor: "from-blue-500 to-indigo-600",
      manager: "Executive Team",
      bio: "Designing calm, human-centered workplace software and scalable design systems.",
    },
    {
      id: "emp-3",
      employeeId: "PF-1003",
      firstName: "Maya",
      lastName: "Chen",
      email: "maya.chen@peopleflow.demo",
      phone: "+65 6123 4890",
      jobTitle: "Director of People Ops",
      departmentId: "dept-people",
      employmentType: "Full-time",
      joiningDate: "2023-01-20",
      dateOfBirth: makeUpcomingDob(1991, 2),
      country: "Singapore",
      workLocation: "Singapore Hub",
      status: "Active",
      shiftId: "shift-apac",
      avatarColor: "from-teal-500 to-emerald-600",
      manager: "Executive Team",
      bio: "Passionate about inclusive hiring, transparent career ladders, and remote-first culture.",
    },
    {
      id: "emp-4",
      employeeId: "PF-1004",
      firstName: "Daniel",
      lastName: "Brooks",
      email: "daniel.brooks@peopleflow.demo",
      phone: "+1 212 555 0148",
      jobTitle: "VP of Enterprise Sales",
      departmentId: "dept-sales",
      employmentType: "Full-time",
      joiningDate: "2023-03-14",
      dateOfBirth: makeUpcomingDob(1988, 25),
      country: "United States",
      workLocation: "New York Office",
      status: "Active",
      shiftId: "shift-amer",
      avatarColor: "from-rose-400 to-orange-500",
      manager: "Executive Team",
      bio: "Helping global enterprises modernize HR workflows with PeopleFlow.",
    },
    {
      id: "emp-5",
      employeeId: "PF-1005",
      firstName: "Nadia",
      lastName: "Al-Mansoor",
      email: "nadia.almansoor@peopleflow.demo",
      phone: "+971 4 555 8810",
      jobTitle: "Finance Controller",
      departmentId: "dept-fin",
      employmentType: "Full-time",
      joiningDate: "2023-04-10",
      dateOfBirth: makeUpcomingDob(1989, 17),
      country: "UAE",
      workLocation: "Dubai Office",
      status: "Active",
      shiftId: "shift-emea",
      avatarColor: "from-amber-400 to-orange-500",
      manager: "Executive Team",
      bio: "Overseeing multi-currency payroll governance, FP&A, and global compliance.",
    },
    {
      id: "emp-6",
      employeeId: "PF-1006",
      firstName: "Lucas",
      lastName: "Ferreira",
      email: "lucas.ferreira@peopleflow.demo",
      phone: "+55 11 98842 1102",
      jobTitle: "Customer Operations Lead",
      departmentId: "dept-ops",
      employmentType: "Full-time",
      joiningDate: "2023-05-22",
      dateOfBirth: makeUpcomingDob(1993, 38),
      country: "Brazil",
      workLocation: "Sao Paulo Remote",
      status: "On Leave",
      shiftId: "shift-amer",
      avatarColor: "from-cyan-500 to-teal-600",
      manager: "Executive Team",
      bio: "Building responsive global customer support programs and onboarding playbooks.",
    },
    {
      id: "emp-7",
      employeeId: "PF-1007",
      firstName: "Hannah",
      lastName: "Weber",
      email: "hannah.weber@peopleflow.demo",
      phone: "+49 30 5551 7742",
      jobTitle: "Senior Staff Engineer",
      departmentId: "dept-eng",
      employmentType: "Full-time",
      joiningDate: "2023-07-03",
      dateOfBirth: makeUpcomingDob(1994, 0),
      country: "Germany",
      workLocation: "Berlin Hub",
      status: "Active",
      shiftId: "shift-emea",
      avatarColor: "from-fuchsia-500 to-pink-600",
      manager: "Aarav Mehta",
      bio: "Owning real-time analytics pipelines and distributed frontend performance.",
    },
    {
      id: "emp-8",
      employeeId: "PF-1008",
      firstName: "Ethan",
      lastName: "Nguyen",
      email: "ethan.nguyen@peopleflow.demo",
      phone: "+1 415 555 0199",
      jobTitle: "Product Manager",
      departmentId: "dept-des",
      employmentType: "Full-time",
      joiningDate: "2023-09-11",
      dateOfBirth: makeUpcomingDob(1995, 44),
      country: "United States",
      workLocation: "San Francisco Office",
      status: "Active",
      shiftId: "shift-amer",
      avatarColor: "from-sky-500 to-blue-600",
      manager: "Clara Lindqvist",
      bio: "Focusing on attendance automation, global leave rules, and manager insights.",
    },
    {
      id: "emp-9",
      employeeId: "PF-1009",
      firstName: "Priya",
      lastName: "Nair",
      email: "priya.nair@peopleflow.demo",
      phone: "+91 98450 22911",
      jobTitle: "Senior People Partner",
      departmentId: "dept-people",
      employmentType: "Full-time",
      joiningDate: "2024-01-15",
      dateOfBirth: makeUpcomingDob(1992, 62),
      country: "India",
      workLocation: "Bengaluru HQ",
      status: "Active",
      shiftId: "shift-apac",
      avatarColor: "from-teal-500 to-emerald-600",
      manager: "Maya Chen",
      bio: "Partnering with engineering and design leaders on retention and career coaching.",
    },
    {
      id: "emp-10",
      employeeId: "PF-1010",
      firstName: "Kenji",
      lastName: "Takahashi",
      email: "kenji.takahashi@peopleflow.demo",
      phone: "+81 3 5550 2410",
      jobTitle: "Solutions Architect",
      departmentId: "dept-sales",
      employmentType: "Full-time",
      joiningDate: "2024-03-04",
      dateOfBirth: makeUpcomingDob(1991, 9),
      country: "Japan",
      workLocation: "Tokyo Remote",
      status: "Active",
      shiftId: "shift-apac",
      avatarColor: "from-violet-500 to-purple-600",
      manager: "Daniel Brooks",
      bio: "Working with APAC enterprise prospects on HRIS migrations and integrations.",
    },
    {
      id: "emp-11",
      employeeId: "PF-1011",
      firstName: "Sofia",
      lastName: "Martinez",
      email: "sofia.martinez@peopleflow.demo",
      phone: "+1 416 555 0135",
      jobTitle: "UX Researcher",
      departmentId: "dept-des",
      employmentType: "Contract",
      joiningDate: "2024-06-17",
      dateOfBirth: makeUpcomingDob(1996, 20),
      country: "Canada",
      workLocation: "Toronto Remote",
      status: "On Leave",
      shiftId: "shift-amer",
      avatarColor: "from-rose-400 to-orange-500",
      manager: "Clara Lindqvist",
      bio: "Running usability studies across global HR managers and mobile employees.",
    },
    {
      id: "emp-12",
      employeeId: "PF-1012",
      firstName: "Oliver",
      lastName: "Grant",
      email: "oliver.grant@peopleflow.demo",
      phone: "+61 2 5550 8421",
      jobTitle: "Support Operations Specialist",
      departmentId: "dept-ops",
      employmentType: "Full-time",
      joiningDate: "2024-08-19",
      dateOfBirth: makeUpcomingDob(1997, 73),
      country: "Australia",
      workLocation: "Sydney Office",
      status: "Probation",
      shiftId: "shift-support",
      avatarColor: "from-blue-500 to-indigo-600",
      manager: "Lucas Ferreira",
      bio: "Supporting enterprise customers across APAC and EMEA overlap hours.",
    },
    {
      id: "emp-13",
      employeeId: "PF-1013",
      firstName: "Amara",
      lastName: "Okafor",
      email: "amara.okafor@peopleflow.demo",
      phone: "+44 20 7946 0845",
      jobTitle: "Frontend Engineer",
      departmentId: "dept-eng",
      employmentType: "Full-time",
      joiningDate: "2025-01-13",
      dateOfBirth: makeUpcomingDob(1996, 31),
      country: "United Kingdom",
      workLocation: "London Office",
      status: "Active",
      shiftId: "shift-emea",
      avatarColor: "from-fuchsia-500 to-pink-600",
      manager: "Hannah Weber",
      bio: "Crafting accessible React components and high-density data interfaces.",
    },
    {
      id: "emp-14",
      employeeId: "PF-1014",
      firstName: "Liam",
      lastName: "O'Connor",
      email: "liam.oconnor@peopleflow.demo",
      phone: "+1 312 555 0171",
      jobTitle: "Payroll Analyst",
      departmentId: "dept-fin",
      employmentType: "Part-time",
      joiningDate: "2025-02-03",
      dateOfBirth: makeUpcomingDob(1993, 55),
      country: "United States",
      workLocation: "Chicago Remote",
      status: "Active",
      shiftId: "shift-amer",
      avatarColor: "from-amber-400 to-orange-500",
      manager: "Nadia Al-Mansoor",
      bio: "Specializing in North American payroll reconciliation and benefits audits.",
    },
  ];

  // Generate realistic attendance records for today and past 6 days
  const attendance: AttendanceRecord[] = [];
  const pastDays = [0, -1, -2, -3, -4, -5, -6];

  pastDays.forEach((offset) => {
    const date = getDaysOffsetISO(offset);
    const dayOfWeek = new Date(date + "T12:00:00").getDay();
    if (offset < 0 && (dayOfWeek === 0 || dayOfWeek === 6)) return; // skip past weekends

    employees.forEach((emp, idx) => {
      if (emp.status === "Terminated") return;
      let status: AttendanceRecord["status"] = "Present";
      let checkIn = "08:55";
      let checkOut = offset === 0 ? undefined : "17:35";
      let hoursWorked = offset === 0 ? 6.5 : 8.5;
      const workMode: AttendanceRecord["workMode"] = idx % 3 === 0 ? "Remote" : idx % 3 === 1 ? "Office" : "Hybrid";
      let notes = "";

      if (emp.status === "On Leave" && offset >= -2) {
        status = "On Leave";
        checkIn = undefined as unknown as string;
        checkOut = undefined;
        hoursWorked = 0;
        notes = "Approved leave period";
      } else if ((idx + Math.abs(offset)) % 11 === 0) {
        status = "Late";
        checkIn = "09:42";
        hoursWorked = offset === 0 ? 5.8 : 7.8;
        notes = "Traffic / delayed transit";
      } else if ((idx + Math.abs(offset)) % 17 === 0 && offset !== 0) {
        status = "Absent";
        checkIn = undefined as unknown as string;
        checkOut = undefined;
        hoursWorked = 0;
        notes = "Unplanned absence";
      } else if (offset === 0 && idx === 11) {
        status = "Absent";
        checkIn = undefined as unknown as string;
        checkOut = undefined;
        hoursWorked = 0;
        notes = "No clock-in recorded yet";
      } else if (offset === 0 && (idx === 4 || idx === 9)) {
        status = "Late";
        checkIn = idx === 4 ? "09:38" : "09:52";
        hoursWorked = 5.4;
        notes = "Joined morning standup late";
      } else {
        const mins = 45 + ((idx * 3 + Math.abs(offset)) % 20);
        checkIn = mins >= 60 ? `09:0${mins - 60}` : `08:${mins}`;
      }

      attendance.push({
        id: `att-${date}-${emp.id}`,
        employeeId: emp.id,
        date,
        checkIn: status === "Absent" || status === "On Leave" ? undefined : checkIn,
        checkOut: status === "Absent" || status === "On Leave" ? undefined : checkOut,
        status,
        workMode,
        hoursWorked,
        notes: notes || undefined,
      });
    });
  });

  const leaveTypes = [
    {
      id: "lt-annual",
      name: "Annual Leave",
      code: "AL",
      daysPerYear: 22,
      paid: true,
      accent: "blue" as const,
      description: "Paid vacation time accrued monthly across all global entities.",
    },
    {
      id: "lt-sick",
      name: "Sick Leave",
      code: "SL",
      daysPerYear: 12,
      paid: true,
      accent: "coral" as const,
      description: "Paid medical and mental health recovery days.",
    },
    {
      id: "lt-parental",
      name: "Parental Leave",
      code: "PL",
      daysPerYear: 90,
      paid: true,
      accent: "purple" as const,
      description: "Dedicated bonding leave for new parents and adoptive families.",
    },
    {
      id: "lt-casual",
      name: "Personal / Casual",
      code: "CL",
      daysPerYear: 6,
      paid: true,
      accent: "teal" as const,
      description: "Short-notice personal errands, family events, or appointments.",
    },
    {
      id: "lt-unpaid",
      name: "Unpaid Sabbatical",
      code: "UL",
      daysPerYear: 30,
      paid: false,
      accent: "amber" as const,
      description: "Extended unpaid time off requiring manager and HR approval.",
    },
  ];

  const leaveRequests = [
    {
      id: "lr-1",
      employeeId: "emp-13",
      leaveTypeId: "lt-annual",
      startDate: getDaysOffsetISO(5),
      endDate: getDaysOffsetISO(9),
      days: 5,
      reason: "Family trip to Lisbon",
      status: "Pending" as const,
      appliedOn: getDaysOffsetISO(-1),
    },
    {
      id: "lr-2",
      employeeId: "emp-8",
      leaveTypeId: "lt-casual",
      startDate: getDaysOffsetISO(3),
      endDate: getDaysOffsetISO(3),
      days: 1,
      reason: "Moving apartment utilities setup",
      status: "Pending" as const,
      appliedOn: getDaysOffsetISO(-1),
    },
    {
      id: "lr-3",
      employeeId: "emp-10",
      leaveTypeId: "lt-sick",
      startDate: getDaysOffsetISO(1),
      endDate: getDaysOffsetISO(2),
      days: 2,
      reason: "Dental procedure and recovery",
      status: "Pending" as const,
      appliedOn: today,
    },
    {
      id: "lr-4",
      employeeId: "emp-6",
      leaveTypeId: "lt-annual",
      startDate: getDaysOffsetISO(-2),
      endDate: getDaysOffsetISO(4),
      days: 7,
      reason: "Annual holiday break in Florianopolis",
      status: "Approved" as const,
      appliedOn: getDaysOffsetISO(-10),
      reviewedBy: "Maya Chen",
      reviewNote: "Coverage confirmed with Oliver and support leads.",
    },
    {
      id: "lr-5",
      employeeId: "emp-11",
      leaveTypeId: "lt-sick",
      startDate: getDaysOffsetISO(-1),
      endDate: getDaysOffsetISO(1),
      days: 3,
      reason: "Recovering from seasonal flu",
      status: "Approved" as const,
      appliedOn: getDaysOffsetISO(-2),
      reviewedBy: "Clara Lindqvist",
      reviewNote: "Get well soon!",
    },
    {
      id: "lr-6",
      employeeId: "emp-14",
      leaveTypeId: "lt-unpaid",
      startDate: getDaysOffsetISO(14),
      endDate: getDaysOffsetISO(18),
      days: 5,
      reason: "Extended personal travel during Q1 close",
      status: "Rejected" as const,
      appliedOn: getDaysOffsetISO(-6),
      reviewedBy: "Nadia Al-Mansoor",
      reviewNote: "Conflicts with payroll close window; please reschedule for next month.",
    },
  ];

  const currentYear = new Date().getFullYear();
  const holidays: Holiday[] = [
    {
      id: "hol-1",
      name: "New Year's Day",
      date: `${currentYear + 1}-01-01`,
      country: "Global",
      type: "Public",
      description: "Observed across all PeopleFlow global hubs.",
    },
    {
      id: "hol-2",
      name: "Republic Day",
      date: `${currentYear + 1}-01-26`,
      country: "India",
      type: "Public",
      description: "National public holiday for Bengaluru & India remote staff.",
    },
    {
      id: "hol-3",
      name: "Company Recharge Day",
      date: getDaysOffsetISO(18),
      country: "Global",
      type: "Company",
      description: "Paid wellness day off for the entire organization.",
    },
    {
      id: "hol-4",
      name: "Lunar New Year",
      date: `${currentYear + 1}-02-17`,
      country: "Singapore",
      type: "Public",
      description: "Observed in Singapore and optionally available across APAC.",
    },
    {
      id: "hol-5",
      name: "Early May Bank Holiday",
      date: `${currentYear + 1}-05-04`,
      country: "United Kingdom",
      type: "Public",
      description: "UK bank holiday for London office and UK remote employees.",
    },
    {
      id: "hol-6",
      name: "Independence Day",
      date: `${currentYear + 1}-07-04`,
      country: "United States",
      type: "Public",
      description: "US federal holiday observed across US teams.",
    },
    {
      id: "hol-7",
      name: "German Unity Day",
      date: `${currentYear + 1}-10-03`,
      country: "Germany",
      type: "Public",
      description: "National day of Germany for Berlin hub team members.",
    },
    {
      id: "hol-8",
      name: "Volunteer Impact Day",
      date: getDaysOffsetISO(42),
      country: "Global",
      type: "Optional",
      description: "Take a paid day to volunteer with a community organization of your choice.",
    },
  ];

  const documents = [
    {
      id: "doc-1",
      title: "Global Employee Handbook 2026",
      category: "Handbook" as const,
      fileName: "PeopleFlow_Employee_Handbook_2026.pdf",
      fileSize: "4.2 MB",
      mimeType: "application/pdf",
      uploadedBy: "Maya Chen",
      uploadedAt: getDaysOffsetISO(-24),
      description: "Comprehensive guide covering culture, benefits, working hours, and workplace policies.",
      visibility: "Company-wide" as const,
    },
    {
      id: "doc-2",
      title: "Remote & Hybrid Work Policy",
      category: "Policy" as const,
      fileName: "Remote_Hybrid_Policy_v3.pdf",
      fileSize: "1.1 MB",
      mimeType: "application/pdf",
      uploadedBy: "Priya Nair",
      uploadedAt: getDaysOffsetISO(-18),
      description: "Home office stipend guidelines, core collaboration hours, and travel expectations.",
      visibility: "Company-wide" as const,
    },
    {
      id: "doc-3",
      title: "Engineering Onboarding Checklist",
      category: "Onboarding" as const,
      fileName: "Eng_Onboarding_Kit.docx",
      fileSize: "640 KB",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      uploadedBy: "Aarav Mehta",
      uploadedAt: getDaysOffsetISO(-12),
      departmentId: "dept-eng",
      description: "First 30-60-90 day milestones, dev environment access, and mentor pairing.",
      visibility: "Department" as const,
    },
    {
      id: "doc-4",
      title: "Standard Employment Agreement (UK)",
      category: "Contract" as const,
      fileName: "UK_Employment_Contract_Template.pdf",
      fileSize: "880 KB",
      mimeType: "application/pdf",
      uploadedBy: "Nadia Al-Mansoor",
      uploadedAt: getDaysOffsetISO(-9),
      description: "Template agreement aligned with UK employment law for London hires.",
      visibility: "HR Only" as const,
    },
    {
      id: "doc-5",
      title: "Global Tax Withholding Summary",
      category: "Tax Form" as const,
      fileName: "Global_Tax_Forms_Checklist.xlsx",
      fileSize: "320 KB",
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      uploadedBy: "Liam O'Connor",
      uploadedAt: getDaysOffsetISO(-5),
      departmentId: "dept-fin",
      description: "Reference pack for W-9, W-8BEN, P45, and Form 16 collection.",
      visibility: "HR Only" as const,
    },
    {
      id: "doc-6",
      title: "Amara Okafor — Security Awareness Certificate",
      category: "Certificate" as const,
      fileName: "Amara_Security_Cert_2026.pdf",
      fileSize: "410 KB",
      mimeType: "application/pdf",
      uploadedBy: "Maya Chen",
      uploadedAt: getDaysOffsetISO(-2),
      employeeId: "emp-13",
      description: "Completed annual data privacy and SOC2 security awareness training.",
      visibility: "Employee" as const,
    },
  ];

  const activities = [
    {
      id: "act-1",
      type: "leave" as const,
      action: "submitted a Sick Leave request",
      actor: "Kenji Takahashi",
      target: "2 days",
      timestamp: makePastISO(1),
      accent: "coral" as const,
    },
    {
      id: "act-2",
      type: "leave" as const,
      action: "requested Annual Leave",
      actor: "Amara Okafor",
      target: "5 days",
      timestamp: makePastISO(4),
      accent: "blue" as const,
    },
    {
      id: "act-3",
      type: "document" as const,
      action: "uploaded Security Awareness Certificate",
      actor: "Maya Chen",
      target: "Amara Okafor",
      timestamp: makePastISO(16),
      accent: "teal" as const,
    },
    {
      id: "act-4",
      type: "employee" as const,
      action: "approved leave request for",
      actor: "Clara Lindqvist",
      target: "Sofia Martinez",
      timestamp: makePastISO(26),
      accent: "purple" as const,
    },
    {
      id: "act-5",
      type: "attendance" as const,
      action: "completed monthly payroll check",
      actor: "Nadia Al-Mansoor",
      target: "Finance & Legal",
      timestamp: makePastISO(48),
      accent: "amber" as const,
    },
  ];

  return {
    employees,
    departments,
    attendance,
    leaveTypes,
    leaveRequests,
    shifts,
    holidays,
    documents,
    activities,
    settings: {
      companyName: "PeopleFlow Demo Corp",
      tagline: "People First. Work Smarter.",
      supportEmail: "hr-demo@peopleflow.demo",
      website: "https://peopleflow.demo",
      headquarters: "San Francisco, USA · London, UK · Bengaluru, IN",
      defaultTimezone: "UTC",
      workWeekStart: "Monday",
      dateFormat: "MMM DD, YYYY",
      workingHoursPerDay: 8,
      emailNotifications: true,
      leaveAlertNotifications: true,
      attendanceAlerts: true,
      birthdayReminders: true,
      compactMode: false,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export const EMPLOYEE_GROWTH_BASELINE = [
  { month: "Jul", employees: 8, hires: 1 },
  { month: "Aug", employees: 9, hires: 1 },
  { month: "Sep", employees: 10, hires: 1 },
  { month: "Oct", employees: 11, hires: 2 },
  { month: "Nov", employees: 12, hires: 1 },
  { month: "Dec", employees: 14, hires: 2 },
];

/**
 * Minimal starter dataset (only 3 sample employees & a few records)
 * so owners can reset clutter and still see how every module works.
 */
export function createMinimalSeedData(): PeopleFlowStore {
  const full = createSeedData();
  const keptDepts = full.departments.slice(0, 3);
  const keptShifts = full.shifts.slice(0, 2);
  const keptEmployees = full.employees.slice(0, 3).map((e, i) => ({
    ...e,
    departmentId: keptDepts[i]?.id || e.departmentId,
    shiftId: keptShifts[i % keptShifts.length]?.id || e.shiftId,
    status: i === 2 ? ("On Leave" as const) : ("Active" as const),
  }));
  const keptEmpIds = new Set(keptEmployees.map((e) => e.id));
  const today = getTodayISO();

  return {
    employees: keptEmployees,
    departments: keptDepts,
    shifts: keptShifts,
    attendance: full.attendance.filter((a) => a.date === today && keptEmpIds.has(a.employeeId)),
    leaveTypes: full.leaveTypes.slice(0, 2),
    leaveRequests: [
      {
        id: "lr-min-1",
        employeeId: keptEmployees[0].id,
        leaveTypeId: full.leaveTypes[0].id,
        startDate: getDaysOffsetISO(4),
        endDate: getDaysOffsetISO(5),
        days: 2,
        reason: "Sample pending leave request",
        status: "Pending",
        appliedOn: today,
      },
      {
        id: "lr-min-2",
        employeeId: keptEmployees[2].id,
        leaveTypeId: full.leaveTypes[1].id,
        startDate: today,
        endDate: getDaysOffsetISO(1),
        days: 2,
        reason: "Sample approved leave request",
        status: "Approved",
        appliedOn: getDaysOffsetISO(-1),
        reviewedBy: "Workspace Owner",
      },
    ],
    holidays: full.holidays.slice(0, 2),
    documents: full.documents.slice(0, 2),
    activities: [
      {
        id: "act-min-1",
        type: "employee",
        action: "reset workspace to 3 starter records",
        actor: "Owner",
        target: "PeopleFlow",
        timestamp: new Date().toISOString(),
        accent: "teal",
      },
      {
        id: "act-min-2",
        type: "leave",
        action: "submitted sample Annual Leave request",
        actor: `${keptEmployees[0].firstName} ${keptEmployees[0].lastName}`,
        target: "2 days",
        timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
        accent: "blue",
      },
    ],
    settings: {
      ...full.settings,
      companyName: full.settings.companyName,
    },
    lastUpdated: new Date().toISOString(),
  };
}
