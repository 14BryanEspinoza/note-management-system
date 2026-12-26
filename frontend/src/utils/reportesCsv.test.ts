import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildReporteGeneralCsv,
  downloadReporteGeneralCsv,
  escapeCsvCell,
} from "./reportesCsv";
import type { ReporteGeneralItem } from "../types";

const reportes: ReporteGeneralItem[] = [
  {
    id: 1,
    nombre: "Ana Martínez",
    numeroIdentificacion: "001-1001",
    anio: 5,
    trimestre: 3,
    promedio: 88.5,
    cantidadNotas: 3,
  },
  {
    id: 2,
    nombre: 'Luis "El Genio", García',
    numeroIdentificacion: "=SUM(A1:A2)",
    anio: 2,
    trimestre: 1,
    promedio: 45,
    cantidadNotas: 2,
  },
];

describe("reportesCsv", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("guards spreadsheet formula prefixes", () => {
    expect(escapeCsvCell("=1+1")).toBe("'=1+1");
    expect(escapeCsvCell("+cmd")).toBe("'+cmd");
    expect(escapeCsvCell("-2")).toBe("'-2");
    expect(escapeCsvCell("@import")).toBe("'@import");
    expect(escapeCsvCell("\ttext")).toBe("'\ttext");
    expect(escapeCsvCell("\rtext")).toBe('"\'\rtext"');
    expect(escapeCsvCell(-2)).toBe("-2");
    expect(escapeCsvCell(88.5)).toBe("88.5");
    expect(escapeCsvCell("normal")).toBe("normal");
  });

  it("quotes cells with commas, quotes and line breaks", () => {
    expect(escapeCsvCell('Luis "El Genio", García')).toBe(
      '"Luis ""El Genio"", García"',
    );
    expect(escapeCsvCell("línea 1\nlínea 2")).toBe('"línea 1\nlínea 2"');
    expect(escapeCsvCell("a,b")).toBe('"a,b"');
  });

  it("builds a UTF-8 CSV with BOM, headers, CRLF and status", () => {
    const csv = buildReporteGeneralCsv(reportes);

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain(
      "Estudiante,Número de identificación,Año,Trimestre,Promedio,Cantidad de notas,Estado",
    );
    expect(csv).toContain("Ana Martínez,001-1001,5,3,88.5,3,Aprobado");
    expect(csv).toContain(
      '"Luis ""El Genio"", García",\'=SUM(A1:A2),2,1,45,2,Bajo desempeño',
    );
    expect(csv.endsWith("\r\n")).toBe(true);
    expect(csv.split("\r\n")).toHaveLength(4);
  });

  it("downloads the generated CSV through a temporary link", () => {
    vi.useFakeTimers();
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => "blob:reporte");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectURL,
    });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    downloadReporteGeneralCsv(reportes, "custom.csv");

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob.type).toBe("text/csv;charset=utf-8;");
    expect(clickSpy).toHaveBeenCalledTimes(1);

    vi.runAllTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:reporte");
  });
});
