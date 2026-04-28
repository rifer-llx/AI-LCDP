export interface SkillConfig {
  url?: string;
  method?: string;
  headers?: Record<string, string>;
}

export interface Skill {
  id: string;
  name: string;
  description: string | null;
  type: string;
  builtinType: string | null;
  config: string | null;
  inputSchema: string | null;
  outputSchema: string | null;
  isActive: boolean;
  userId: string;
}

export interface CustomSkillResult {
  success: boolean;
  data?: unknown;
  message?: string;
}

export interface BuiltinSkill {
  type: string;
  name: string;
  description: string;
  inputSchema: Record<string, string>;
  outputSchema: Record<string, string>;
}

export interface HttpSkillParams {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
}

export interface HttpSkillResult {
  status: number;
  data: unknown;
  headers: Record<string, string>;
}

export interface JsonSkillParams {
  action: string;
  data?: unknown;
}

export interface JsonSkillResult {
  result: unknown;
}

export interface RegexSkillParams {
  text: string;
  pattern: string;
  flags?: string;
}

export interface RegexSkillResult {
  matches: string[];
  groups: Record<string, string>;
}

export interface TimeSkillResult {
  datetime: string;
  timestamp: number;
  date: string;
  time: string;
}
