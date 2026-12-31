import React from "react";
import { EmployeeProfileView } from "@/components/employees/EmployeeProfileView";

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EmployeeProfileView id={id} />;
}
