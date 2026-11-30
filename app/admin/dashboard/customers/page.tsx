import AdminModuleInfo from "@/src/shared/components/admin/AdminModuleInfo";

export const metadata = { title: "Clientes" };

export default function CustomersPage() {
  return (
    <AdminModuleInfo
      title="Clientes"
      description="El directorio de clientes aún no está habilitado."
      note="El panel aún no lista cuentas ni segmentos. Puedes consultar las compras registradas en la sección Pedidos."
      link={{ href: "/admin/dashboard/orders", label: "Ir a Pedidos" }}
    />
  );
}
