/**
 * API endpoint for calculator configuration
 * Returns calculator settings and formulas
 */

import { successResponse } from "@/lib/api-response";

interface Formula {
  id: string;
  name: string;
  nameKz: string;
  formula: string;
  category: string;
}

const formulas: Formula[] = [
  // Physics formulas
  {
    id: "speed",
    name: "Скорость",
    nameKz: "Жылдамдық",
    formula: "v = s / t",
    category: "physics",
  },
  {
    id: "acceleration",
    name: "Ускорение",
    nameKz: "Үдеу",
    formula: "a = (v - v₀) / t",
    category: "physics",
  },
  {
    id: "force",
    name: "Сила",
    nameKz: "Күш",
    formula: "F = m × a",
    category: "physics",
  },
  {
    id: "work",
    name: "Работа",
    nameKz: "Жұмыс",
    formula: "A = F × s",
    category: "physics",
  },
  {
    id: "power",
    name: "Мощность",
    nameKz: "Қуат",
    formula: "P = A / t",
    category: "physics",
  },
  {
    id: "kinetic-energy",
    name: "Кинетическая энергия",
    nameKz: "Кинетикалық энергия",
    formula: "Eₖ = (m × v²) / 2",
    category: "physics",
  },
  {
    id: "potential-energy",
    name: "Потенциальная энергия",
    nameKz: "Потенциалдық энергия",
    formula: "Eₚ = m × g × h",
    category: "physics",
  },
  {
    id: "pressure",
    name: "Давление",
    nameKz: "Қысым",
    formula: "P = F / S",
    category: "physics",
  },

  // Math formulas
  {
    id: "area-triangle",
    name: "Площадь треугольника",
    nameKz: "Үшбұрыштың ауданы",
    formula: "S = (a × h) / 2",
    category: "geometry",
  },
  {
    id: "area-circle",
    name: "Площадь круга",
    nameKz: "Дөңгелектің ауданы",
    formula: "S = π × r²",
    category: "geometry",
  },
  {
    id: "volume-sphere",
    name: "Объем шара",
    nameKz: "Шардың көлемі",
    formula: "V = (4 × π × r³) / 3",
    category: "geometry",
  },
  {
    id: "pythagorean",
    name: "Теорема Пифагора",
    nameKz: "Пифагор теоремасы",
    formula: "a² + b² = c²",
    category: "geometry",
  },

  // Chemistry formulas
  {
    id: "ideal-gas",
    name: "Уравнение идеального газа",
    nameKz: "Идеал газ теңдеуі",
    formula: "PV = nRT",
    category: "chemistry",
  },
  {
    id: "concentration",
    name: "Молярная концентрация",
    nameKz: "Молярлық концентрация",
    formula: "C = n / V",
    category: "chemistry",
  },
];

const constants = [
  { name: "Число Пи (π)", value: "3.14159", symbol: "π" },
  { name: "Число Эйлера (e)", value: "2.71828", symbol: "e" },
  { name: "Ускорение свободного падения", value: "9.8 м/с²", symbol: "g" },
  { name: "Скорость света", value: "3×10⁸ м/с", symbol: "c" },
  { name: "Постоянная Планка", value: "6.626×10⁻³⁴ Дж·с", symbol: "h" },
  { name: "Газовая постоянная", value: "8.314 Дж/(моль·К)", symbol: "R" },
];

/**
 * GET /api/tools/calculator
 * Get calculator configuration, formulas, and constants
 */
export async function GET() {
  return successResponse({
    formulas: formulas.map((f) => ({
      id: f.id,
      name: f.name,
      nameKz: f.nameKz,
      formula: f.formula,
      category: f.category,
    })),
    constants,
    categories: [
      { id: "physics", name: "Физика", nameKz: "Физика" },
      { id: "geometry", name: "Геометрия", nameKz: "Геометрия" },
      { id: "chemistry", name: "Химия", nameKz: "Химия" },
    ],
    features: {
      basicOperations: true,
      scientificMode: true,
      history: true,
      formulas: true,
      constants: true,
    },
  });
}
