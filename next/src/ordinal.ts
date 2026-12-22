// 1 to "1st", 12 to "12th", 22 to "22nd"
export function ordinal(n: number): string {
  const isTeen = n % 100 >= 11 && n % 100 <= 13;   // 11th, 12th and 13th break the last-digit rule
  const suffix = isTeen ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${suffix}`;
}
