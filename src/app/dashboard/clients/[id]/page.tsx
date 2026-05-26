import ClientProfileClient from './ClientProfileClient';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <ClientProfileClient id={resolvedParams.id} />;
}
