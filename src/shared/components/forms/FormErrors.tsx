export default function FormErrors({
<<<<<<< HEAD
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <p
=======
  children, id,
}: {
  children: React.ReactNode; id?: string;
}) {
  return (
    <p id={id}
>>>>>>> origin/23-nov
      className="
        flex items-start gap-2
        rounded-md border border-red-200
        bg-red-50 px-3 py-2 my-2
        text-sm text-red-600
      "
    >
      <span className="mt-[2px]">⚠️</span>
      <span>{children}</span>
    </p>
  );
}