import axios from 'axios';
import {
  HttpSkillParams,
  HttpSkillResult,
  JsonSkillParams,
  JsonSkillResult,
  RegexSkillParams,
  RegexSkillResult,
  TimeSkillResult,
} from '../types';

export async function executeBuiltinSkill(
  type: string,
  params: Record<string, unknown>,
): Promise<unknown> {
  switch (type) {
    case 'time':
      return executeTimeSkill();
    case 'http':
      return executeHttpSkill(params);
    case 'json':
      return executeJsonSkill(params);
    case 'regex':
      return executeRegexSkill(params);
    default:
      throw new Error(`Unknown builtin skill type: ${type}`);
  }
}

function executeTimeSkill(): TimeSkillResult {
  const now = new Date();
  return {
    datetime: now.toISOString(),
    timestamp: now.getTime(),
    date: now.toDateString(),
    time: now.toTimeString(),
  };
}

async function executeHttpSkill(
  params: Record<string, unknown>,
): Promise<HttpSkillResult> {
  const httpParams = params as unknown as HttpSkillParams;
  const { url, method = 'GET', headers = {}, body } = httpParams;

  if (!url) {
    throw new Error('URL is required for HTTP skill');
  }

  try {
    const response = await axios({
      url,
      method,
      headers,
      data: body,
    });

    return {
      status: response.status,
      data: response.data,
      headers: response.headers as Record<string, string>,
    };
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`HTTP request failed: ${errorMessage}`);
  }
}

function executeJsonSkill(params: Record<string, unknown>): JsonSkillResult {
  const jsonParams = params as unknown as JsonSkillParams;
  const { action, data } = jsonParams;

  if (!action) {
    throw new Error('Action is required for JSON skill');
  }

  switch (action) {
    case 'parse':
      if (typeof data !== 'string') {
        throw new Error('Data must be a string for parse action');
      }
      try {
        return { result: JSON.parse(data) };
      } catch {
        throw new Error('Invalid JSON');
      }
    case 'stringify':
      try {
        return { result: JSON.stringify(data) };
      } catch {
        throw new Error('Failed to stringify data');
      }
    default:
      throw new Error(`Unknown JSON action: ${action}`);
  }
}

function executeRegexSkill(params: Record<string, unknown>): RegexSkillResult {
  const regexParams = params as unknown as RegexSkillParams;
  const { text, pattern, flags = '' } = regexParams;

  if (!text || !pattern) {
    throw new Error('Text and pattern are required for regex skill');
  }

  try {
    const regex = new RegExp(pattern, flags);
    const matches = text.match(regex);

    return {
      matches: matches || [],
      groups: matches?.groups || {},
    };
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Invalid regex pattern: ${errorMessage}`);
  }
}
