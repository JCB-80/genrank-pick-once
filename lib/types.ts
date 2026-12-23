export interface ModelInfo {
  modelId: string;
  name: string;
  provider: string;
  weight: number;
  webSearch: boolean;
  collection: string;
}

export interface Citation {
  url: string;
  domain: string;
  title: string;
  type: string | null;
}

export interface ResponseEntity {
  id: string;
  slug: string;
  name: string;
  rank: number;
}

export interface ModelResponse {
  modelId: string;
  status: 'ok' | 'empty' | 'failed';
  measuredAt: string;
  responseText: string;
  entities: ResponseEntity[];
  citations: Citation[];
}

export interface Cell4w {
  entityId: string;
  modelId: string;
  trials: number;
  mentions: number;
  meanRank: number | null;
}

export interface ScenarioData {
  key: string;
  question: {
    id: string;
    slug: string;
    text: string;
    intent: string;
    topic: string;
    categories: string[];
    status: string;
  };
  weekStart: string;
  methodologyVersion: string;
  cellsWindow: { fromWeek: string; toWeek: string };
  responses: ModelResponse[];
  cells4w: Cell4w[];
  entities: { id: string; slug: string; name: string }[];
}

export interface CategoryRankRow {
  id: string;
  slug: string;
  name: string;
  rank: number;
  score: number;
  previousRank: number | null;
}

export interface CategoryMeta {
  key: string;
  name_ko: string;
  level: number;
  geo_mode: string | null;
  questions: number;
  regional_questions: number;
  brands: number;
  leaders: { id: string; slug: string; name: string; score: number }[];
  rankings?: {
    weekStart: string;
    previousWeek: string | null;
    total: number;
    rows: CategoryRankRow[];
  };
}

export interface BrandOverview {
  id: string;
  slug: string;
  name: string;
  website: string | null;
  description: string | null;
  categories: {
    key: string;
    name: string;
    rank: number;
    total: number;
    score: number;
    mentions4w: number;
    questions: number;
  }[];
  questions: {
    slug: string;
    text: string;
    status: string;
    inclusionRate4w: number;
    meanRank: number | null;
    models: { modelId: string; trials: number; mentions: number; meanRank: number | null }[];
  }[];
  coMentions: { id: string; slug: string; name: string; answers: number; questions: number; surfaces: number }[];
  sources: { domain: string; type: string; answers: number; questions: number; surfaces: number }[];
  trend: { category: { key: string; name: string }; points: { weekStart: string; rank: number; total: number }[] }[];
  site: { host: string; citedAnswers: number | null } | null;
  runs: { weekStart: string; status: string; completedAt: string | null }[];
  meta: { weekStart: string | null; methodologyVersion: string | null };
}

export interface Snapshot {
  builtAt: string;
  apiVersion: string;
  weekStart: string;
  edition: string;
  methodologyVersion: string;
  panelLabel: string;
  models: ModelInfo[];
  categories: Record<string, CategoryMeta>;
  scenarios: Record<string, ScenarioData>;
  brands: Record<string, BrandOverview>;
}
