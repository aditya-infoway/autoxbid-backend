import moment from "moment";
import { selectWithJoins } from "./index";

interface FinancialYearRow {
  financialYearId: number;
  startDate: Date | string;
  endDate: Date | string;
}

export interface FinancialYearInfo {
  financialYearId: number;
  fyLabel: string;
  startDate: Date | string;
  endDate: Date | string;
}

/**
 * financialYearId valid hai ya nahi (isi companyId ka hai ya nahi) check karke
 * poori row return karta hai. Invalid ho to null.
 */
export const getFinancialYearById = async (
  financialYearId: number | string | null | undefined,
  companyId: number | string,
): Promise<FinancialYearInfo | null> => {
  if (!financialYearId) return null;

  const rows = (await selectWithJoins(
    "financialyear",
    [],
    { financialYearId, companyId, delete: 0 },
    ["financialYearId", "startDate", "endDate"],
  )) as FinancialYearRow[];

  if (!rows.length) return null;

  const fy = rows[0];

  return {
    financialYearId: fy.financialYearId,
    fyLabel: `${moment(fy.startDate).format("YY")}-${moment(fy.endDate).format("YY")}`,
    startDate: fy.startDate,
    endDate: fy.endDate,
  };
};