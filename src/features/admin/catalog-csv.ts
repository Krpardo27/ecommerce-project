export type CsvValue = string | number;

function csvCell(value: CsvValue) {
  const text =
    typeof value === "string" &&
    (/^[\t\r\n]/.test(value) || /^[=+@-]/.test(value.trimStart()))
      ? `'${value}`
      : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function catalogCsv(
  headings: readonly string[],
  rows: readonly (readonly CsvValue[])[],
) {
  return `\uFEFF${[headings, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

export function downloadCatalogCsv(
  filename: string,
  headings: readonly string[],
  rows: readonly (readonly CsvValue[])[],
) {
  const url = URL.createObjectURL(
    new Blob([catalogCsv(headings, rows)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
