import StaffDetailView from "@/features/user/components/staff/detail/StaffDetailView";

export default async function AdminStaffDetailPage({params}: {params: Promise<{ id: string }>;}) {
  const { id} = await params;

  return <StaffDetailView staffId={id} />;
}