export interface FacialAnalysis {
  faceShape: string;
  faceShapeDesc: string;
  features: { name: string; score: number; comment: string }[];
  skinScore: number;
  skinComment: string;
  overallScore: number;
}

export interface OutfitAdvice {
  styleTypes: { name: string; desc: string; matchScore: number }[];
  colorPalette: { name: string; hex: string }[];
  items: { name: string; reason: string; category: string }[];
}

export interface HairstyleRecommend {
  faceShapeMatch: string;
  hairstyles: { name: string; desc: string; matchScore: number; tags: string[] }[];
  hairColors: { name: string; hex: string; reason: string }[];
}

export interface OverallScore {
  total: number;
  dimensions: { name: string; score: number; comment: string }[];
  suggestions: string[];
}

export interface ReportData {
  id: string;
  createdAt: string;
  imageUrl: string;
  facialAnalysis: FacialAnalysis;
  outfitAdvice: OutfitAdvice;
  hairstyleRecommend: HairstyleRecommend;
  overallScore: OverallScore;
}

export interface GenerateReportParams {
  image: File;
  gender: string;
  age: number;
  stylePreference: string[];
  description?: string;
}
