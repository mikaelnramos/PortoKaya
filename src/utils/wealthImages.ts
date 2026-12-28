import heroWealthBackdrop from '../assets/images/hero_wealth_backdrop_1798457587524.jpg';
import aiAdvisorBanner from '../assets/images/ai_advisor_banner_1798457588051.jpg';
import assetPropertyCover from '../assets/images/asset_property_cover_1798457588519.jpg';
import assetCapitalCover from '../assets/images/asset_capital_cover_1798457589200.jpg';
import assetGoldCover from '../assets/images/asset_gold_cover_1798457589199.jpg';
import assetSavingsCover from '../assets/images/asset_savings_cover_1798457589315.jpg';
import { AssetCategory, GoalCategory } from '../types/wealth';

export const WEALTH_IMAGES = {
  heroBackdrop: heroWealthBackdrop,
  aiAdvisorBanner: aiAdvisorBanner,
  property: assetPropertyCover,
  capital: assetCapitalCover,
  gold: assetGoldCover,
  savings: assetSavingsCover,
} as const;

export function getAssetCoverImage(category: AssetCategory): {
  src: string | null;
  alt: string;
  fallbackClass: string;
} {
  switch (category) {
    case 'real_estate':
      return {
        src: WEALTH_IMAGES.property,
        alt: 'Arsitektur hunian modern minimalis tropis',
        fallbackClass: 'from-emerald-900 to-slate-800',
      };
    case 'capital_market':
    case 'pension_insurance':
      return {
        src: WEALTH_IMAGES.capital,
        alt: 'Menara kaca kawasan finansial saat senja',
        fallbackClass: 'from-teal-900 to-slate-900',
      };
    case 'crypto_gold':
      return {
        src: WEALTH_IMAGES.gold,
        alt: 'Batangan emas murni di atas batu slate gelap',
        fallbackClass: 'from-amber-900 to-slate-900',
      };
    case 'cash_equivalents':
      return {
        src: WEALTH_IMAGES.savings,
        alt: 'Dompet kulit hijau dan catatan finansial minimalis',
        fallbackClass: 'from-emerald-800 to-slate-700',
      };
    case 'vehicles_tangible':
    default:
      return {
        src: null,
        alt: 'Aset fisik & koleksi bernilai',
        fallbackClass: 'from-slate-800 to-slate-900',
      };
  }
}

export function getGoalCoverImage(category: GoalCategory): {
  src: string;
  alt: string;
  fallbackClass: string;
} {
  switch (category) {
    case 'property':
      return {
        src: WEALTH_IMAGES.property,
        alt: 'Target properti rumah impian modern',
        fallbackClass: 'from-emerald-900 to-slate-800',
      };
    case 'investment':
      return {
        src: WEALTH_IMAGES.capital,
        alt: 'Target akumulasi investasi pasar modal',
        fallbackClass: 'from-teal-900 to-slate-900',
      };
    case 'debt_payoff':
      return {
        src: WEALTH_IMAGES.gold,
        alt: 'Target pelunasan kewajiban dan kebebasan finansial',
        fallbackClass: 'from-slate-800 to-emerald-950',
      };
    case 'savings':
    default:
      return {
        src: WEALTH_IMAGES.savings,
        alt: 'Target dana darurat dan tabungan keluarga',
        fallbackClass: 'from-emerald-800 to-slate-700',
      };
  }
}
