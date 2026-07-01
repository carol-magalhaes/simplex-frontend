import React from "react";
import type { SimplexIteration } from "./simplexEngine";

interface TableauDisplayProps {
  iteration: SimplexIteration;
  iterIndex: number;
  decimalPlaces?: number;
}

export const TableauDisplay: React.FC<TableauDisplayProps> = ({
  iteration,
  iterIndex,
  decimalPlaces = 4,
}) => {
  const { tableau, headers, pivotCol, pivotRow, objectiveRow, objectiveRhs, message } = iteration;

  const cellClass = (colIdx: number, rowIdx: number) => {
    const isPivotCol = pivotCol === colIdx;
    const isPivotRow = pivotRow === rowIdx;
    if (isPivotCol && isPivotRow)
      return "bg-amber-300 font-bold text-amber-900 ring-2 ring-amber-500";
    if (isPivotCol) return "bg-purple-100 text-purple-900";
    if (isPivotRow) return "bg-blue-100 text-blue-900";
    return "text-slate-700";
  };

  const formatVal = (v: number) => {
    const safeValue = Math.abs(v) < 1e-8 ? 0 : v;
    return safeValue.toFixed(decimalPlaces);
  };

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden">
      {/* Cabeçalho da iteração */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="bg-purple-700 text-white text-xs font-bold px-2 py-1 rounded-full">
            {iterIndex === 0 ? "INICIAL" : `ITER ${iterIndex}`}
          </span>
          <p className="text-sm text-slate-600">{message}</p>
        </div>
        {pivotCol !== null && pivotRow !== null && (
          <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-1 rounded-md">
            Pivô destacado
          </span>
        )}
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm font-mono">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-3 py-2 text-slate-500 font-semibold text-xs w-16">Base</th>
              {headers.map((h, j) => (
                <th
                  key={j}
                  className={`px-3 py-2 text-center text-xs font-semibold ${
                    pivotCol === j ? "bg-purple-100 text-purple-700" : "text-slate-500"
                  }`}
                >
                  {h}
                </th>
              ))}
              <th className="px-3 py-2 text-center text-xs font-semibold text-slate-500 border-l border-slate-300">
                RHS (b)
              </th>
            </tr>
          </thead>
          <tbody>
            {tableau.map((row, i) => (
              <tr
                key={i}
                className={`border-b border-slate-100 ${
                  pivotRow === i ? "bg-blue-50" : i % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                }`}
              >
                <td className="px-3 py-2 font-bold text-purple-700 text-xs">{row.basicVar}</td>
                {row.coeffs.map((val, j) => (
                  <td key={j} className={`px-3 py-2 text-center ${cellClass(j, i)}`}>
                    {formatVal(val)}
                  </td>
                ))}
                <td className={`px-3 py-2 text-center font-semibold border-l border-slate-300 ${
                  pivotRow === i ? "text-blue-800" : "text-slate-800"
                }`}>
                  {formatVal(row.rhs)}
                </td>
              </tr>
            ))}
            {/* Linha Z */}
            <tr className="bg-slate-800 text-white border-t-2 border-purple-400">
              <td className="px-3 py-2 font-bold text-purple-300 text-xs">Z</td>
              {objectiveRow.map((val, j) => (
                <td key={j} className={`px-3 py-2 text-center text-xs font-mono ${
                  val < -1e-9 ? "text-red-300 font-bold" : "text-slate-300"
                }`}>
                  {formatVal(val)}
                </td>
              ))}
              <td className="px-3 py-2 text-center font-bold text-amber-300 border-l border-slate-600">
                {formatVal(objectiveRhs)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
