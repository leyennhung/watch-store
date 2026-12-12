import CustomerDetailView from "@/features/user/components/customers/detail/CustomerDetailView";

export default async function AdminCustomerDetailPage({params,}: { params: Promise<{ id: string }>;}) {
  const { id } = await params;
  return <CustomerDetailView key={id} customerId={id} />;
}
