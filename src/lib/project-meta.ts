const splitMonth = (month: string): { year: number; month: number } => {
  const [year, monthNumber] = month.split("-").map(Number);
  return { year, month: monthNumber };
};

export const getProjectMonthShort = (month: string): string => {
  const [year, monthNumber] = month.split("-");
  return `${monthNumber} / ${year}`;
};

export const getNoteDateShort = (day: string): string => {
  const [year, monthNumber, dayNumber] = day.split("-");
  return `${dayNumber} / ${monthNumber} / ${year}`;
};

export const projectMonthStart = (month: string): Date => {
  const parts = splitMonth(month);
  return new Date(Date.UTC(parts.year, parts.month - 1, 1));
};
