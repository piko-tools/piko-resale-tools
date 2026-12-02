export const DEFAULTS = Object.freeze({ target: 300000, beforeProfit: 1500, afterProfit: 5000, beforeMinutes: 20, afterMinutes: 20 });
export const LIMITS = Object.freeze({ target: 100000000, beforeProfit: 100000000, afterProfit: 100000000, beforeMinutes: 100000, afterMinutes: 100000 });

export function calculate(values) {
  for (const key of Object.keys(DEFAULTS)) {
    if (typeof values[key] !== 'number' || !Number.isFinite(values[key]) || (key.endsWith('Minutes') ? values[key] < 0 : values[key] <= 0) || values[key] > LIMITS[key]) throw new RangeError(key);
    if (key.endsWith('Minutes') ? Math.abs(values[key] * 10 - Math.round(values[key] * 10)) > 1e-6 : !Number.isInteger(values[key])) throw new RangeError(key);
  }
  const scenario = (profit, minutes) => {
    const count = Math.ceil(values.target / profit);
    const hours = count * minutes / 60;
    return { count, daily: count / 30, hours, hourly: hours === 0 ? null : values.target / hours };
  };
  const before = scenario(values.beforeProfit, values.beforeMinutes);
  const after = scenario(values.afterProfit, values.afterMinutes);
  const countSaved = before.count - after.count;
  const hoursSaved = before.hours - after.hours;
  return { before, after, countSaved, countRate: countSaved / before.count * 100, hoursSaved, annualHoursSaved: hoursSaved * 12, hourlyRatio: before.hourly === null || after.hourly === null ? null : after.hourly / before.hourly };
}
