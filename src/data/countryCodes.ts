/**
 * International Country Selector Data for TailorOS Phone Authentication
 */

export interface CountryItem {
  name: string;
  code: string;
  dialCode: string;
  flag: string;
  placeholder: string;
  defaultCurrency: 'GHS' | 'USD' | 'NGN' | 'KES' | 'GBP' | 'EUR';
}

export const COUNTRIES: CountryItem[] = [
  {
    name: 'Ghana',
    code: 'GH',
    dialCode: '+233',
    flag: '🇬🇭',
    placeholder: '24 456 7890',
    defaultCurrency: 'GHS'
  },
  {
    name: 'Nigeria',
    code: 'NG',
    dialCode: '+234',
    flag: '🇳🇬',
    placeholder: '803 123 4567',
    defaultCurrency: 'NGN'
  },
  {
    name: 'United Kingdom',
    code: 'GB',
    dialCode: '+44',
    flag: '🇬🇧',
    placeholder: '7911 123456',
    defaultCurrency: 'GBP'
  },
  {
    name: 'United States',
    code: 'US',
    dialCode: '+1',
    flag: '🇺🇸',
    placeholder: '(555) 234-5678',
    defaultCurrency: 'USD'
  },
  {
    name: 'Kenya',
    code: 'KE',
    dialCode: '+254',
    flag: '🇰🇪',
    placeholder: '712 345678',
    defaultCurrency: 'KES'
  },
  {
    name: 'South Africa',
    code: 'ZA',
    dialCode: '+27',
    flag: '🇿🇦',
    placeholder: '82 123 4567',
    defaultCurrency: 'USD'
  },
  {
    name: 'Ivory Coast',
    code: 'CI',
    dialCode: '+225',
    flag: '🇨🇮',
    placeholder: '07 12 34 56',
    defaultCurrency: 'USD'
  },
  {
    name: 'United Arab Emirates',
    code: 'AE',
    dialCode: '+971',
    flag: '🇦🇪',
    placeholder: '50 123 4567',
    defaultCurrency: 'USD'
  },
  {
    name: 'Canada',
    code: 'CA',
    dialCode: '+1',
    flag: '🇨🇦',
    placeholder: '(416) 555-0199',
    defaultCurrency: 'USD'
  },
  {
    name: 'Germany',
    code: 'DE',
    dialCode: '+49',
    flag: '🇩🇪',
    placeholder: '151 23456789',
    defaultCurrency: 'EUR'
  },
  {
    name: 'France',
    code: 'FR',
    dialCode: '+33',
    flag: '🇫🇷',
    placeholder: '6 12 34 56 78',
    defaultCurrency: 'EUR'
  }
];
