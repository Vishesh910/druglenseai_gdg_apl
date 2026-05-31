export interface ActiveIngredient {
  name: string;
  strength: string;
}

export interface SearchedMedicine {
  brand_name: string;
  generic_name: string;
  active_ingredients: ActiveIngredient[];
  strength: string;
  manufacturer: string;
  dosage_form: string;
  therapeutic_category?: string;
  typical_price?: string;
  drug_class?: string;
}

export interface AlternativeMedicine {
  rank: number;
  medicine_name: string;
  manufacturer: string;
  active_ingredients: ActiveIngredient[];
  strength: string;
  price: string; // typically e.g. "$4.50" or "$4.50 (Pack of 30)"
  unit_price?: string; // to calculate savings accurately
  savings_percentage: string; // percentage saved, e.g. "65%"
  availability_status: string; // high, medium, low
  quality_match: string; // "Equivalent"
}

export interface CostInsights {
  cheapest_alternative: string;
  maximum_savings_percentage: string;
  maximum_savings_value: string;
  total_alternatives: number;
  recommendation_summary: string;
}

export interface SearchResponse {
  searched_medicine: SearchedMedicine;
  alternatives: AlternativeMedicine[];
  insights: CostInsights;
  search_completed_at: string;
  grounding_citations?: Array<{ uri: string; title: string }>;
  is_fallback?: boolean;
  is_live_fda?: boolean;
}
