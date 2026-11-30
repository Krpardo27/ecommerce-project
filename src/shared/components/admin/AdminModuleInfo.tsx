import Link from "next/link";
import { FiArrowRight, FiInfo } from "react-icons/fi";
import { requireAdmin } from "@/src/lib/auth-server";
import Section from "../ui/PanelSection";

type Props = {
  title: string;
  description: string;
  note: string;
  link: { href: string; label: string };
};

export default async function AdminModuleInfo({
  title,
  description,
  note,
  link,
}: Props) {
  await requireAdmin();
  return (
    <Section title={title} description={description}>
      <div className="flex items-start gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700">
        <FiInfo
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-red-800"
        />
        <p>{note}</p>
      </div>
      <Link
        href={link.href}
        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 px-4 text-sm font-semibold hover:bg-zinc-50"
      >
        {link.label} <FiArrowRight aria-hidden="true" />
      </Link>
    </Section>
  );
}
