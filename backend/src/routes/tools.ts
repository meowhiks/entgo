import { Router, Request, Response } from "express";
import { successResponse } from "../lib/api-response";

const router = Router();

// ==================== Calculator data ====================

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

// ==================== GET /calculator ====================

router.get("/calculator", async (req: Request, res: Response) => {
  return successResponse(res, {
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
});

// ==================== Periodic Table data ====================

interface PeriodicElement {
  number: number;
  symbol: string;
  name: string;
  nameKz: string;
  atomicMass: number;
  category: string;
  group: number;
  period: number;
}

const periodicTable: PeriodicElement[] = [
  // Period 1
  { number: 1, symbol: "H", name: "Водород", nameKz: "Сутегі", atomicMass: 1.008, category: "nonmetal", group: 1, period: 1 },
  { number: 2, symbol: "He", name: "Гелий", nameKz: "Гелий", atomicMass: 4.003, category: "noble-gas", group: 18, period: 1 },

  // Period 2
  { number: 3, symbol: "Li", name: "Литий", nameKz: "Литий", atomicMass: 6.941, category: "alkali-metal", group: 1, period: 2 },
  { number: 4, symbol: "Be", name: "Бериллий", nameKz: "Бериллий", atomicMass: 9.012, category: "alkaline-earth", group: 2, period: 2 },
  { number: 5, symbol: "B", name: "Бор", nameKz: "Бор", atomicMass: 10.811, category: "metalloid", group: 13, period: 2 },
  { number: 6, symbol: "C", name: "Углерод", nameKz: "Көміртегі", atomicMass: 12.011, category: "nonmetal", group: 14, period: 2 },
  { number: 7, symbol: "N", name: "Азот", nameKz: "Азот", atomicMass: 14.007, category: "nonmetal", group: 15, period: 2 },
  { number: 8, symbol: "O", name: "Кислород", nameKz: "Оттегі", atomicMass: 15.999, category: "nonmetal", group: 16, period: 2 },
  { number: 9, symbol: "F", name: "Фтор", nameKz: "Фтор", atomicMass: 18.998, category: "halogen", group: 17, period: 2 },
  { number: 10, symbol: "Ne", name: "Неон", nameKz: "Неон", atomicMass: 20.180, category: "noble-gas", group: 18, period: 2 },

  // Period 3
  { number: 11, symbol: "Na", name: "Натрий", nameKz: "Натрий", atomicMass: 22.990, category: "alkali-metal", group: 1, period: 3 },
  { number: 12, symbol: "Mg", name: "Магний", nameKz: "Магний", atomicMass: 24.305, category: "alkaline-earth", group: 2, period: 3 },
  { number: 13, symbol: "Al", name: "Алюминий", nameKz: "Алюминий", atomicMass: 26.982, category: "post-transition", group: 13, period: 3 },
  { number: 14, symbol: "Si", name: "Кремний", nameKz: "Кремний", atomicMass: 28.086, category: "metalloid", group: 14, period: 3 },
  { number: 15, symbol: "P", name: "Фосфор", nameKz: "Фосфор", atomicMass: 30.974, category: "nonmetal", group: 15, period: 3 },
  { number: 16, symbol: "S", name: "Сера", nameKz: "Күкірт", atomicMass: 32.065, category: "nonmetal", group: 16, period: 3 },
  { number: 17, symbol: "Cl", name: "Хлор", nameKz: "Хлор", atomicMass: 35.453, category: "halogen", group: 17, period: 3 },
  { number: 18, symbol: "Ar", name: "Аргон", nameKz: "Аргон", atomicMass: 39.948, category: "noble-gas", group: 18, period: 3 },

  // Period 4 (selected elements)
  { number: 19, symbol: "K", name: "Калий", nameKz: "Калий", atomicMass: 39.098, category: "alkali-metal", group: 1, period: 4 },
  { number: 20, symbol: "Ca", name: "Кальций", nameKz: "Кальций", atomicMass: 40.078, category: "alkaline-earth", group: 2, period: 4 },
  { number: 26, symbol: "Fe", name: "Железо", nameKz: "Темір", atomicMass: 55.845, category: "transition-metal", group: 8, period: 4 },
  { number: 29, symbol: "Cu", name: "Медь", nameKz: "Мыс", atomicMass: 63.546, category: "transition-metal", group: 11, period: 4 },
  { number: 30, symbol: "Zn", name: "Цинк", nameKz: "Мырыш", atomicMass: 65.38, category: "transition-metal", group: 12, period: 4 },

  // Period 5 (selected elements)
  { number: 47, symbol: "Ag", name: "Серебро", nameKz: "Күміс", atomicMass: 107.868, category: "transition-metal", group: 11, period: 5 },

  // Period 6 (selected elements)
  { number: 79, symbol: "Au", name: "Золото", nameKz: "Алтын", atomicMass: 196.967, category: "transition-metal", group: 11, period: 6 },
  { number: 82, symbol: "Pb", name: "Свинец", nameKz: "Қорғасын", atomicMass: 207.2, category: "post-transition", group: 14, period: 6 },
];

// ==================== GET /periodic-table ====================

router.get("/periodic-table", async (req: Request, res: Response) => {
  const symbol = req.query.symbol as string | undefined;
  const number = req.query.number as string | undefined;

  if (symbol) {
    const element = periodicTable.find(
      (el) => el.symbol.toLowerCase() === symbol.toLowerCase()
    );
    return successResponse(res, { element: element || null });
  }

  if (number) {
    const element = periodicTable.find((el) => el.number === parseInt(number));
    return successResponse(res, { element: element || null });
  }

  return successResponse(res, {
    elements: periodicTable,
    categories: {
      "alkali-metal": "Щелочные металлы",
      "alkaline-earth": "Щелочноземельные металлы",
      "transition-metal": "Переходные металлы",
      "post-transition": "Постпереходные металлы",
      "metalloid": "Металлоиды",
      "nonmetal": "Неметаллы",
      "halogen": "Галогены",
      "noble-gas": "Благородные газы",
    },
  });
});

export default router;
