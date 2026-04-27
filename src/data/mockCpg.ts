export type Retailer = "Target" | "Walmart" | "Kroger";
export type Category = "Snacks" | "Beverages" | "Household";
export type Region = "Northeast" | "South" | "Midwest" | "West";

export type TimeGrain = "week" | "month";

export type FactRow = {
  dateKey: string; // ISO date (week start or month start)
  grain: TimeGrain;
  retailer: Retailer;
  category: Category;
  sku: string;
  region: Region;
  units: number;
  sales: number; // USD
  shelfFacings: number; // simulated shelf presence
};

const retailers: Retailer[] = ["Target", "Walmart", "Kroger"];
const categories: Category[] = ["Snacks", "Beverages", "Household"];
const regions: Region[] = ["Northeast", "South", "Midwest", "West"];

const skusByCategory: Record<Category, string[]> = {
  Snacks: ["Trail Bites 12oz", "Crunch Chips 9oz", "Protein Bars 10ct", "Kids Snack Mix"],
  Beverages: ["Sparkling Lime 12pk", "Cold Brew 4pk", "Electrolyte 6pk", "Iced Tea 1L"],
  Household: ["Paper Towels 6ct", "Dish Pods 32ct", "Laundry Detergent 64oz", "Surface Spray 24oz"]
};

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function round(n: number) {
  return Math.round(n);
}

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

function startOfWeek(d: Date) {
  const x = new Date(d);
  const day = x.getDay(); // 0 Sun
  const diff = (day + 6) % 7; // Monday start
  x.setDate(x.getDate() - diff);
  x.setHours(0, 0, 0, 0);
  return x;
}

function startOfMonth(d: Date) {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x;
}

function generateDates(grain: TimeGrain, periods: number) {
  const now = new Date();
  const base = grain === "week" ? startOfWeek(now) : startOfMonth(now);
  const dates: string[] = [];
  for (let i = periods - 1; i >= 0; i--) {
    const dt =
      grain === "week" ? addDays(base, -7 * i) : new Date(base.getFullYear(), base.getMonth() - i, 1);
    dates.push(isoDate(dt));
  }
  return dates;
}

function categoryBase(category: Category) {
  switch (category) {
    case "Snacks":
      return { price: 3.75, units: 1200, seasonality: 0.08 };
    case "Beverages":
      return { price: 6.5, units: 900, seasonality: 0.12 };
    case "Household":
      return { price: 9.25, units: 650, seasonality: 0.04 };
  }
}

function retailerMultiplier(retailer: Retailer) {
  switch (retailer) {
    case "Target":
      return { units: 0.95, price: 1.05, space: 0.95 };
    case "Walmart":
      return { units: 1.1, price: 0.98, space: 1.1 };
    case "Kroger":
      return { units: 1.0, price: 1.0, space: 1.0 };
  }
}

function regionMultiplier(region: Region) {
  switch (region) {
    case "Northeast":
      return 1.02;
    case "South":
      return 1.0;
    case "Midwest":
      return 0.98;
    case "West":
      return 1.05;
  }
}

export function createMockFacts(seed = 42) {
  const rng = mulberry32(seed);
  const facts: FactRow[] = [];

  const grains: TimeGrain[] = ["week", "month"];
  for (const grain of grains) {
    const periods = grain === "week" ? 26 : 12;
    const dateKeys = generateDates(grain, periods);

    for (const dateKey of dateKeys) {
      const tIndex = dateKeys.indexOf(dateKey) / Math.max(1, dateKeys.length - 1); // 0..1
      for (const retailer of retailers) {
        for (const category of categories) {
          const skuList = skusByCategory[category];
          for (const sku of skuList) {
            for (const region of regions) {
              const base = categoryBase(category);
              const rm = retailerMultiplier(retailer);
              const regM = regionMultiplier(region);

              // Simulate trend + mild seasonality + noise
              const trend = 1 + (tIndex - 0.5) * 0.18; // +/- 9%
              const seasonal = 1 + Math.sin((tIndex * Math.PI * 2 + rng() * 0.4) * 1) * base.seasonality;
              const noise = 1 + (rng() - 0.5) * 0.18;
              const skuLift = 0.88 + rng() * 0.32;

              let units =
                base.units *
                rm.units *
                regM *
                trend *
                seasonal *
                noise *
                skuLift *
                (grain === "month" ? 4.25 : 1);

              // shelf space impacts units
              const facings =
                6 *
                rm.space *
                (0.85 + rng() * 0.5) *
                (category === "Snacks" ? 1.05 : 1) *
                (category === "Household" ? 0.95 : 1);
              const spaceFactor = clamp(0.72 + facings / 12, 0.65, 1.35);
              units *= spaceFactor;

              // price varies slightly by retailer and sku
              const price =
                base.price *
                rm.price *
                (0.93 + rng() * 0.18) *
                (sku.includes("Detergent") ? 1.25 : 1) *
                (sku.includes("Cold Brew") ? 1.18 : 1);

              units = clamp(units, 20, 999999);
              const sales = units * price;

              facts.push({
                dateKey,
                grain,
                retailer,
                category,
                sku,
                region,
                units: round(units),
                sales: round(sales),
                shelfFacings: round(facings)
              });
            }
          }
        }
      }
    }
  }

  return facts;
}

export const DIMENSIONS = {
  retailers,
  categories,
  regions,
  skusByCategory
};

