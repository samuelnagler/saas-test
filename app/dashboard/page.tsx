import { getServerSession } from "next-auth";

export default async function Dashboard() {
  const session = await getServerSession();
  if (!session) {
    return <p>Bitte einloggen …</p>;
  }
  return (
    <main>
      <h1>Ihr Dashboard</h1>
      <p>Hier sehen Sie Ihre Websites und Abonnements.</p>
    </main>
  );
}
