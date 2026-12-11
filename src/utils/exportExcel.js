/**
 * Download rows as a CSV file Excel can open.
 * @param {string} filename - e.g. "users.xlsx.csv" or "users.csv"
 * @param {string[]} headers
 * @param {Array<Array<string|number|boolean|null|undefined>>} rows
 */
export function exportToExcel(filename, headers, rows) {
  const escapeCell = (value) => {
    const str = value == null ? "" : String(value);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ];

  // BOM helps Excel detect UTF-8
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
