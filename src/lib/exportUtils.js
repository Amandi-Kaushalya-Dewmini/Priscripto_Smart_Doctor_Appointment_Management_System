import { jsPDF } from "jspdf";
import "jspdf-autotable";
import ExcelJS from "exceljs";
// Helper to format currency
const formatCurrency = (val) => {
    const num = Number(val);
    if (isNaN(num)) return val;
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(num);
};
// Helper to format date
const formatDate = (val) => {
    if (!val) return "";
    const d = new Date(val);
    if (isNaN(d.getTime())) return val;
    return d.toISOString().split("T")[0];
};
/**
 * 1. CSV EXPORT (UTF-8 with BOM for Excel compatibility)
 * @param {Array<Object>} data Row data
 * @param {Array<Object>} columns { key: string, label: string }
 * @param {string} filename Output file name
 */
export function exportToCSV(data, columns, filename = "report") {
    const headerRow = columns.map(col => `"${col.label.replace(/"/g, '""')}"`).join(",");
    const bodyRows = data.map(row =>
        columns.map(col => {
            const val = row[col.key] === undefined || row[col.key] === null ? "" : String(row[col.key]);
            return `"${val.replace(/"/g, '""')}"`;
        }).join(",")
    );

    const csvContent = "\uFEFF" + [headerRow, ...bodyRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}
/**
 * 2. EXCEL EXPORT (ExcelJS styled, borders, formatting, column width auto-fit)
 * @param {Array<Object>} data Row data
 * @param {Array<Object>} columns { key: string, label: string, type: 'text'|'currency'|'date' }
 * @param {string} title Report Title
 * @param {Object} filters Applied filters key-value pairs
 * @param {string} filename Output file name
 */
export async function exportToExcel(data, columns, title = "Report", filters = {}, filename = "report") {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Report");
    // Style helper variables
    const primaryBlue = "1E3A8A";
    const lightGray = "F3F4F6";
    // 1. Hospital Header
    worksheet.mergeCells("A1:H1");
    const hospitalCell = worksheet.getCell("A1");
    hospitalCell.value = "PRISCRIPTO HOSPITAL";
    hospitalCell.font = { name: "Arial", size: 16, bold: true, color: { argb: "FFFFFF" } };
    hospitalCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: primaryBlue } };
    hospitalCell.alignment = { horizontal: "center", vertical: "middle" };
    worksheet.getRow(1).height = 40;
    // 2. Report Details Header
    worksheet.mergeCells("A2:H2");
    const titleCell = worksheet.getCell("A2");
    titleCell.value = `${title} - Generated on ${new Date().toLocaleDateString()}`;
    titleCell.font = { name: "Arial", size: 12, bold: true, color: { argb: "1F2937" } };
    titleCell.alignment = { horizontal: "center" };
    worksheet.getRow(2).height = 25;
    // 3. Filters Information
    let filterRowIdx = 4;
    const activeFilters = Object.entries(filters).filter(([_, val]) => val && val !== "all" && val !== "All");
    if (activeFilters.length > 0) {
        worksheet.getCell(`A${filterRowIdx}`).value = "Applied Filters:";
        worksheet.getCell(`A${filterRowIdx}`).font = { bold: true };

        activeFilters.forEach(([key, val], idx) => {
            const colLetter = String.fromCharCode(66 + idx); // B, C, D...
            worksheet.getCell(`${colLetter}${filterRowIdx}`).value = `${key}: ${val}`;
            worksheet.getCell(`${colLetter}${filterRowIdx}`).font = { italic: true };
        });
        filterRowIdx += 2;
    }
    // 4. Setup Table Headers
    const tableHeaderRowIdx = filterRowIdx;
    const tableHeaderRow = worksheet.getRow(tableHeaderRowIdx);

    columns.forEach((col, idx) => {
        const cell = tableHeaderRow.getCell(idx + 1);
        cell.value = col.label;
        cell.font = { name: "Arial", size: 11, bold: true, color: { argb: "FFFFFF" } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "2563EB" } }; // Slate Blue
        cell.alignment = { horizontal: "left", vertical: "middle" };
        cell.border = {
            top: { style: "thin" },
            bottom: { style: "medium" },
            left: { style: "thin" },
            right: { style: "thin" }
        };
    });
    tableHeaderRow.height = 26;
    // 5. Fill Table Body Data
    let currentWordRowIdx = tableHeaderRowIdx + 1;
    data.forEach(rowData => {
        const row = worksheet.getRow(currentWordRowIdx);
        columns.forEach((col, colIdx) => {
            const cell = row.getCell(colIdx + 1);
            const rawVal = rowData[col.key];
            if (col.type === "currency") {
                cell.value = rawVal !== null && rawVal !== undefined ? Number(rawVal) : "";
                cell.numFormat = "$#,##0.00";
                cell.alignment = { horizontal: "right" };
            } else if (col.type === "date") {
                cell.value = rawVal ? new Date(rawVal) : "";
                cell.numFormat = "yyyy-mm-dd";
                cell.alignment = { horizontal: "left" };
            } else {
                cell.value = rawVal === null || rawVal === undefined ? "" : String(rawVal);
                cell.alignment = { horizontal: "left" };
            }
            // Zebra striping and borders
            cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: currentWordRowIdx % 2 === 0 ? "F9FAFB" : "FFFFFF" }
            };
            cell.border = {
                top: { style: "thin", color: { argb: "E5E7EB" } },
                bottom: { style: "thin", color: { argb: "E5E7EB" } },
                left: { style: "thin", color: { argb: "E5E7EB" } },
                right: { style: "thin", color: { argb: "E5E7EB" } }
            };
        });
        currentWordRowIdx++;
    });
    // 6. Columns Auto-Fit Width
    columns.forEach((col, idx) => {
        const column = worksheet.getColumn(idx + 1);
        let maxLength = col.label.length;
        data.forEach(rowData => {
            let val = rowData[col.key];
            if (col.type === "currency") val = formatCurrency(val);
            else if (col.type === "date") val = formatDate(val);

            const strLen = val ? String(val).length : 0;
            if (strLen > maxLength) maxLength = strLen;
        });
        column.width = Math.min(Math.max(maxLength + 4, 12), 40); // limit between 12 and 40
    });
    // Write Excel and trigger download
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
}
/**
 * 3. PDF EXPORT (jsPDF with jspdf-autotable)
 * @param {Array<Object>} data Row data
 * @param {Array<Object>} columns { key: string, label: string, type: 'text'|'currency'|'date' }
 * @param {string} title Report Title
 * @param {Object} filters Active filters description
 * @param {Object} summary Summary card key-values to display at top
 * @param {string} filename Output file name
 */
export function exportToPDF(data, columns, title = "Report", filters = {}, summary = {}, filename = "report") {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    // Design system colors
    const darkBlue = [30, 58, 138];
    const grayText = [107, 114, 128];
    // 1. Header (Hospital Logo & Title)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(darkBlue[0], darkBlue[1], darkBlue[2]);
    doc.text("PRISCRIPTO HOSPITAL", 14, 20);
    doc.setFontSize(10);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(grayText[0], grayText[1], grayText[2]);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 26);
    // Divider Line
    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.5);
    doc.line(14, 28, 196, 28);
    // 2. Report Subtitle
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text(title.toUpperCase(), 14, 36);
    // 3. Filters
    let currentY = 42;
    const activeFilters = Object.entries(filters).filter(([_, val]) => val && val !== "all" && val !== "All");
    if (activeFilters.length > 0) {
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(55, 65, 81);
        doc.text("Filters Applied:", 14, currentY);

        let filterString = activeFilters.map(([k, v]) => `${k}: ${v}`).join("  |  ");
        doc.setFont("Helvetica", "italic");
        doc.setTextColor(107, 114, 128);

        // Auto wrap filters if too long
        const splitFilters = doc.splitTextToSize(filterString, 140);
        doc.text(splitFilters, 40, currentY);
        currentY += (splitFilters.length * 4) + 2;
    }
    // 4. Summary metrics
    const summaryItems = Object.entries(summary);
    if (summaryItems.length > 0) {
        doc.setDrawColor(209, 213, 219);
        doc.setFillColor(249, 250, 251);
        doc.rect(14, currentY, 182, 14, "FD");
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(31, 41, 55);

        let xOffset = 20;
        summaryItems.forEach(([label, val]) => {
            const displayVal = String(val).includes("$") || typeof val === "string" ? val : formatCurrency(val);
            doc.text(`${label}: ${displayVal}`, xOffset, currentY + 9);
            xOffset += 50;
        });
        currentY += 20;
    } else {
        currentY += 4;
    }
    // 5. Table rows compilation
    const tableHeaders = columns.map(c => c.label);
    const tableRows = data.map(rowData =>
        columns.map(col => {
            let val = rowData[col.key];
            if (col.type === "currency") return formatCurrency(val);
            if (col.type === "date") return formatDate(val);
            return val === null || val === undefined ? "" : String(val);
        })
    );
    // 6. Draw Table
    doc.autoTable({
        startY: currentY,
        head: [tableHeaders],
        body: tableRows,
        theme: "striped",
        headStyles: {
            fillColor: darkBlue,
            textColor: [255, 255, 255],
            fontSize: 9,
            fontStyle: "bold"
        },
        bodyStyles: {
            fontSize: 8.5,
            textColor: [55, 65, 81]
        },
        columnStyles: columns.reduce((acc, col, idx) => {
            if (col.type === "currency") {
                acc[idx] = { halign: "right" };
            }
            return acc;
        }, {}),
        margin: { left: 14, right: 14 },
        didDrawPage: (data) => {
            // 7. Footer: Page Numbers
            const totalPages = doc.internal.getNumberOfPages();
            doc.setFont("Helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(grayText[0], grayText[1], grayText[2]);
            doc.text(
                `Page ${data.pageNumber} of ${totalPages}`,
                196 - 15, // Align right
                287 // Bottom margin
            );
            doc.text("Priscripto Management System - Confidential Report", 14, 287);
        }
    });
    doc.save(`${filename}.pdf`);
}
/**
 * 4. PRINT REPORT TRIGGER
 */
export function triggerPrint(title = "Report") {
    const originalTitle = document.title;
    document.title = `${title}_${new Date().toISOString().split('T')[0]}`;
    window.print();
    // Restore title slightly after
    setTimeout(() => {
        document.title = originalTitle;
    }, 1000);
}
