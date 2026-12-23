export default function CharacterCount({
  id,
  count,
  limit,
}: {
  id: string;
  count: number;
  limit: number;
}) {
  const exceeded = count > limit;
  return (
    <p
      id={id}
      className={`text-right text-xs tabular-nums ${exceeded ? "font-semibold text-red-800" : "text-zinc-600"}`}
    >
      {count} / {limit} caracteres{exceeded && " · Límite superado"}
    </p>
  );
}
