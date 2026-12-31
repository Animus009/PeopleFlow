import type { Metadata } from "next";
import "./globals.css";
import { PeopleFlowProvider } from "@/context/PeopleFlowContext";
import { RoleProvider } from "@/context/RoleContext";
import { ToastProvider } from "@/context/ToastContext";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "PeopleFlow — People First. Work Smarter.",
  description:
    "Modern global HRMS SaaS platform featuring secure authentication, employee management, departments, attendance, leave management, shifts, holidays, and documents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ToastProvider>
          <RoleProvider>
            <PeopleFlowProvider>
              <AppShell>{children}</AppShell>
            </PeopleFlowProvider>
          </RoleProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
