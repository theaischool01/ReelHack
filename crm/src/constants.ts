export interface ProblemStatement {
  id: string;
  name: string;
  category: string;
  label: string;
}

export const PROBLEM_STATEMENTS: ProblemStatement[] = [
  { id: 'PS01', name: 'Restaurant', category: 'Food & Drink', label: 'PS01: Restaurant' },
  { id: 'PS02', name: 'Coffee & Tea Café', category: 'Food & Drink', label: 'PS02: Coffee & Tea Café' },
  { id: 'PS03', name: 'Car Decors', category: 'Automotive', label: 'PS03: Car Decors' },
  { id: 'PS04', name: 'Sneaker & Footwear Store', category: 'Fashion & Retail', label: 'PS04: Sneaker & Footwear Store' },
  { id: 'PS05', name: 'Beauty Salon', category: 'Beauty & Wellness', label: 'PS05: Beauty Salon' },
  { id: 'PS06', name: 'Furniture Store', category: 'Home & Living', label: 'PS06: Furniture Store' },
  { id: 'PS07', name: 'Clothing Boutique', category: 'Fashion & Retail', label: 'PS07: Clothing Boutique' },
  { id: 'PS08', name: 'Solar Solutions', category: 'Clean Energy', label: 'PS08: Solar Solutions' },
  { id: 'PS09', name: 'Gym & Fitness Centre', category: 'Health & Fitness', label: 'PS09: Gym & Fitness Centre' },
  { id: 'PS10', name: 'Laundry Services', category: 'Home Services', label: 'PS10: Laundry Services' },
];

export const getProblemStatementLabel = (idOrName?: string | null): string => {
  if (!idOrName) return '—';
  const clean = idOrName.trim();
  const match = PROBLEM_STATEMENTS.find(
    (p) => p.id.toLowerCase() === clean.toLowerCase() || p.name.toLowerCase() === clean.toLowerCase()
  );
  if (match) return `${match.id}: ${match.name}`;
  return clean;
};
