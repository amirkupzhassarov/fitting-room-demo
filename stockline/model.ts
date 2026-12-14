export interface Scenario {
  opening: number;
  demand: number;
  arrival: number;
  quantity: number;
  enabled: boolean;
  days: number;
}

export const safety = 30;
export function forecast(s: Scenario) {
  let stock = s.opening;
  let lost = 0;
  const points = [{day: 0, stock, lost}];
  for (let day = 1; day <= s.days; day++) {
    if (s.enabled && day === s.arrival) stock += s.quantity;
    const sold = Math.min(stock, s.demand);
    lost += s.demand - sold;
    stock -= sold;
    points.push({day, stock, lost});
  }
  return {
    points,
    firstRisk: points.find(p => p.stock < safety)?.day,
    closing: stock,
    lost
  };
}
