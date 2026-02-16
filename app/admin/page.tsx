import { getServerSession } from "next-auth";

export default async function AdminPage() {
  const session = await getServerSession();
  return (
    <main>
      <h1>Admin Dashboard</h1>
      <p>Übersicht über MRR, aktive Abos und Nutzer.</p>
    </main>
  );
}
