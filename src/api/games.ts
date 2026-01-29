const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface TeamStats {
  wins: number;
  losses: number;
  winPct: number;
  homeRecord: string;
  awayRecord: string;
  lastTen: string;
  streak: string;
}

export interface Team extends TeamStats {
  id?: string;
  name: string;
  logo: string;
  fullName?: string;
}

export interface Game {
  id: number;
  gameId?: string;
  homeTeam: Team;
  awayTeam: Team;
  winProbability: number;
  gameTime: string;
  status?: number;
  gameStatusText?: string;
}

export interface GamesResponse {
  games: Game[];
  date: string;
  error?: string;
}

export interface ScheduleResponse {
  schedule: { [date: string]: number };
  error?: string;
}

export interface StandingsTeam extends TeamStats {
  id: string;
  name: string;
  fullName: string;
  logo: string;
}

export interface StandingsResponse {
  standings: StandingsTeam[];
  error?: string;
}

// 특정 날짜의 경기 목록 가져오기
export async function fetchGames(date: Date): Promise<GamesResponse> {
  const dateStr = formatDate(date);

  try {
    const response = await fetch(`${API_BASE_URL}/games/${dateStr}`);
    if (!response.ok) {
      throw new Error('Failed to fetch games');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching games:', error);
    return { games: [], date: dateStr, error: String(error) };
  }
}

// 월별 경기 스케줄 가져오기
export async function fetchSchedule(year: number, month: number): Promise<ScheduleResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/schedule/${year}/${month}`);
    if (!response.ok) {
      throw new Error('Failed to fetch schedule');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching schedule:', error);
    return { schedule: {}, error: String(error) };
  }
}

// 팀 순위 가져오기
export async function fetchStandings(): Promise<StandingsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/standings`);
    if (!response.ok) {
      throw new Error('Failed to fetch standings');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching standings:', error);
    return { standings: [], error: String(error) };
  }
}

// 날짜를 YYYY-MM-DD 형식으로 변환
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
