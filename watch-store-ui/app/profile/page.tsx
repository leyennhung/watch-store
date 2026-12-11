import CustomerAccountView from '@/features/user/components/customers/CustomerAccountView';

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ google?: string; facebook?: string }> }) {
  const { google, facebook } = await searchParams;
  return <CustomerAccountView googleStatus={google} facebookStatus={facebook} />;
}
