/** Calculations use integer minor units (paise for INR, cents for USD). */
export interface LineItem {
  id: string;
  name: string;
  description: string;
  quantity: string;
  rate: string;
}
export interface Quote {
  id: string;
  title: string;
  client: string;
  email: string;
  initials: string;
  issued: string;
  validUntil: string;
  currency: 'INR' | 'USD';
  items: LineItem[];
  discount: string;
  tax: string;
  notes: string;
}
export interface QuoteEditorProps {
  quote: Quote;
  onChange: (quote: Quote) => void;
  status?: 'ready' | 'loading' | 'error';
  onRetry?: () => void;
}
