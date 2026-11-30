import AdminSidebar from "./AdminSidebar";

export default function AdminPanel({
  children,
  name,
  email,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
}) {
  return (
    <div className="min-h-dvh bg-zinc-50 lg:flex">
      <AdminSidebar name={name} email={email} />
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
