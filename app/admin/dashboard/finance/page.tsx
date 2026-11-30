import AdminModuleInfo from "@/src/shared/components/admin/AdminModuleInfo";

export const metadata = { title: "Finanzas" };

export default function FinancePage() {
  return (
    <AdminModuleInfo
      title="Finanzas"
      description="La tienda aún no gestiona cobros, liquidaciones ni informes financieros."
      note="Los importes disponibles en Analítica corresponden a pedidos registrados y no representan ingresos cobrados."
      link={{ href: "/admin/dashboard#analitica", label: "Ir a Analítica" }}
    />
  );
}
