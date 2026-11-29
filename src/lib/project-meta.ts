const monthYearFormatter = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export const getProjectMonthShort = (month: string): string => {
  const [year, monthNumber] = month.split("-");
  return `${monthNumber} / ${year}`;
};

export const getNoteMonth = (day: string): string => monthYearFormatter.format(new Date(`${day}T00:00:00Z`));

export const getNoteYear = (day: string): string => day.slice(0, 4);

export const projectMonthStart = (month: string): Date => {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, 1));
};
