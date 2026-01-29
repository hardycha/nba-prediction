const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');
const axios = require('axios');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// OpenAI 클라이언트 설정
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json());

// NBA 팀 정보 (팀 ID와 로고 URL 포함)
const NBA_TEAMS = {
  '1610612737': { name: '애틀랜타', fullName: 'Atlanta Hawks', logo: 'https://cdn.nba.com/logos/nba/1610612737/primary/L/logo.svg' },
  '1610612738': { name: '보스턴', fullName: 'Boston Celtics', logo: 'https://cdn.nba.com/logos/nba/1610612738/primary/L/logo.svg' },
  '1610612751': { name: '브루클린', fullName: 'Brooklyn Nets', logo: 'https://cdn.nba.com/logos/nba/1610612751/primary/L/logo.svg' },
  '1610612766': { name: '샬럿', fullName: 'Charlotte Hornets', logo: 'https://cdn.nba.com/logos/nba/1610612766/primary/L/logo.svg' },
  '1610612741': { name: '시카고', fullName: 'Chicago Bulls', logo: 'https://cdn.nba.com/logos/nba/1610612741/primary/L/logo.svg' },
  '1610612739': { name: '클리블랜드', fullName: 'Cleveland Cavaliers', logo: 'https://cdn.nba.com/logos/nba/1610612739/primary/L/logo.svg' },
  '1610612742': { name: '댈러스', fullName: 'Dallas Mavericks', logo: 'https://cdn.nba.com/logos/nba/1610612742/primary/L/logo.svg' },
  '1610612743': { name: '덴버', fullName: 'Denver Nuggets', logo: 'https://cdn.nba.com/logos/nba/1610612743/primary/L/logo.svg' },
  '1610612765': { name: '디트로이트', fullName: 'Detroit Pistons', logo: 'https://cdn.nba.com/logos/nba/1610612765/primary/L/logo.svg' },
  '1610612744': { name: '골든스테이트', fullName: 'Golden State Warriors', logo: 'https://cdn.nba.com/logos/nba/1610612744/primary/L/logo.svg' },
  '1610612745': { name: '휴스턴', fullName: 'Houston Rockets', logo: 'https://cdn.nba.com/logos/nba/1610612745/primary/L/logo.svg' },
  '1610612754': { name: '인디애나', fullName: 'Indiana Pacers', logo: 'https://cdn.nba.com/logos/nba/1610612754/primary/L/logo.svg' },
  '1610612746': { name: 'LA 클리퍼스', fullName: 'LA Clippers', logo: 'https://cdn.nba.com/logos/nba/1610612746/primary/L/logo.svg' },
  '1610612747': { name: 'LA 레이커스', fullName: 'Los Angeles Lakers', logo: 'https://cdn.nba.com/logos/nba/1610612747/primary/L/logo.svg' },
  '1610612763': { name: '멤피스', fullName: 'Memphis Grizzlies', logo: 'https://cdn.nba.com/logos/nba/1610612763/primary/L/logo.svg' },
  '1610612748': { name: '마이애미', fullName: 'Miami Heat', logo: 'https://cdn.nba.com/logos/nba/1610612748/primary/L/logo.svg' },
  '1610612749': { name: '밀워키', fullName: 'Milwaukee Bucks', logo: 'https://cdn.nba.com/logos/nba/1610612749/primary/L/logo.svg' },
  '1610612750': { name: '미네소타', fullName: 'Minnesota Timberwolves', logo: 'https://cdn.nba.com/logos/nba/1610612750/primary/L/logo.svg' },
  '1610612740': { name: '뉴올리언스', fullName: 'New Orleans Pelicans', logo: 'https://cdn.nba.com/logos/nba/1610612740/primary/L/logo.svg' },
  '1610612752': { name: '뉴욕', fullName: 'New York Knicks', logo: 'https://cdn.nba.com/logos/nba/1610612752/primary/L/logo.svg' },
  '1610612760': { name: '오클라호마시티', fullName: 'Oklahoma City Thunder', logo: 'https://cdn.nba.com/logos/nba/1610612760/primary/L/logo.svg' },
  '1610612753': { name: '올랜도', fullName: 'Orlando Magic', logo: 'https://cdn.nba.com/logos/nba/1610612753/primary/L/logo.svg' },
  '1610612755': { name: '필라델피아', fullName: 'Philadelphia 76ers', logo: 'https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg' },
  '1610612756': { name: '피닉스', fullName: 'Phoenix Suns', logo: 'https://cdn.nba.com/logos/nba/1610612756/primary/L/logo.svg' },
  '1610612757': { name: '포틀랜드', fullName: 'Portland Trail Blazers', logo: 'https://cdn.nba.com/logos/nba/1610612757/primary/L/logo.svg' },
  '1610612758': { name: '새크라멘토', fullName: 'Sacramento Kings', logo: 'https://cdn.nba.com/logos/nba/1610612758/primary/L/logo.svg' },
  '1610612759': { name: '샌안토니오', fullName: 'San Antonio Spurs', logo: 'https://cdn.nba.com/logos/nba/1610612759/primary/L/logo.svg' },
  '1610612761': { name: '토론토', fullName: 'Toronto Raptors', logo: 'https://cdn.nba.com/logos/nba/1610612761/primary/L/logo.svg' },
  '1610612762': { name: '유타', fullName: 'Utah Jazz', logo: 'https://cdn.nba.com/logos/nba/1610612762/primary/L/logo.svg' },
  '1610612764': { name: '워싱턴', fullName: 'Washington Wizards', logo: 'https://cdn.nba.com/logos/nba/1610612764/primary/L/logo.svg' },
};

// 팀 이름으로 정보 찾기
const NBA_TEAMS_BY_NAME = {};
for (const [id, info] of Object.entries(NBA_TEAMS)) {
  NBA_TEAMS_BY_NAME[info.fullName] = { ...info, id };
  NBA_TEAMS_BY_NAME[info.fullName.toLowerCase()] = { ...info, id };
}

// 팀 순위/성적 캐시
let teamStandingsCache = null;
let standingsCacheTime = null;
const STANDINGS_CACHE_DURATION = 30 * 60 * 1000; // 30분

// NBA 스케줄 캐시
let scheduleCache = null;
let scheduleCacheTime = null;
const SCHEDULE_CACHE_DURATION = 60 * 60 * 1000; // 1시간

// NBA 팀 순위 가져오기
async function fetchTeamStandings() {
  // 캐시 확인
  if (teamStandingsCache && standingsCacheTime && (Date.now() - standingsCacheTime < STANDINGS_CACHE_DURATION)) {
    console.log('Using cached standings data');
    return teamStandingsCache;
  }

  try {
    const url = 'https://cdn.nba.com/static/json/staticData/standings/2024-25/2024-25_standings.json';

    console.log('Fetching team standings from NBA CDN...');
    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0'
      }
    });

    const standings = {};
    const conferences = response.data.standings?.entries || [];

    for (const team of conferences) {
      const teamId = team.teamId?.toString();
      if (teamId) {
        standings[teamId] = {
          wins: team.wins || 0,
          losses: team.losses || 0,
          winPct: team.winPct || 0,
          rank: team.rank || 0,
          conference: team.conference || '',
          homeRecord: team.homeRecord || '0-0',
          awayRecord: team.awayRecord || '0-0',
          lastTen: team.lastTen || '0-0',
          streak: team.streak || '-',
        };
      }
    }

    // 캐시 저장
    teamStandingsCache = standings;
    standingsCacheTime = Date.now();

    return standings;
  } catch (error) {
    console.error('Error fetching standings:', error.message);

    // 대체 API 시도
    try {
      const altUrl = 'https://stats.nba.com/stats/leaguestandingsv3?LeagueID=00&Season=2024-25&SeasonType=Regular+Season';
      const altResponse = await axios.get(altUrl, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0',
          'Referer': 'https://www.nba.com/'
        }
      });

      const standings = {};
      const resultSets = altResponse.data.resultSets?.[0];
      const headers = resultSets?.headers || [];
      const rows = resultSets?.rowSet || [];

      const teamIdIdx = headers.indexOf('TeamID');
      const winsIdx = headers.indexOf('WINS');
      const lossesIdx = headers.indexOf('LOSSES');
      const winPctIdx = headers.indexOf('WinPCT');
      const homeIdx = headers.indexOf('HOME');
      const awayIdx = headers.indexOf('ROAD');
      const l10Idx = headers.indexOf('L10');
      const streakIdx = headers.indexOf('CurrentStreak');

      for (const row of rows) {
        const teamId = row[teamIdIdx]?.toString();
        if (teamId) {
          standings[teamId] = {
            wins: row[winsIdx] || 0,
            losses: row[lossesIdx] || 0,
            winPct: row[winPctIdx] || 0,
            homeRecord: row[homeIdx] || '0-0',
            awayRecord: row[awayIdx] || '0-0',
            lastTen: row[l10Idx] || '0-0',
            streak: row[streakIdx] || '-',
          };
        }
      }

      teamStandingsCache = standings;
      standingsCacheTime = Date.now();
      return standings;
    } catch (altError) {
      console.error('Alternative standings API also failed:', altError.message);
      return {};
    }
  }
}

// 팀 정보 찾기 헬퍼 함수
function getTeamInfo(teamId) {
  if (NBA_TEAMS[teamId]) {
    return NBA_TEAMS[teamId];
  }
  return { name: 'Unknown', fullName: 'Unknown', logo: 'https://cdn.nba.com/logos/nba/1610612737/primary/L/logo.svg' };
}

function getTeamInfoByName(teamName) {
  if (NBA_TEAMS_BY_NAME[teamName]) {
    return NBA_TEAMS_BY_NAME[teamName];
  }
  if (NBA_TEAMS_BY_NAME[teamName.toLowerCase()]) {
    return NBA_TEAMS_BY_NAME[teamName.toLowerCase()];
  }
  // 부분 매칭
  for (const [name, info] of Object.entries(NBA_TEAMS_BY_NAME)) {
    if (name.toLowerCase().includes(teamName.toLowerCase()) ||
        teamName.toLowerCase().includes(name.toLowerCase())) {
      return info;
    }
  }
  return { name: teamName, fullName: teamName, logo: 'https://cdn.nba.com/logos/nba/1610612737/primary/L/logo.svg' };
}

// UTC 시간을 한국 시간(KST)으로 변환
function convertToKST(utcDateString) {
  const utcDate = new Date(utcDateString);
  // KST는 UTC+9
  const kstDate = new Date(utcDate.getTime() + (9 * 60 * 60 * 1000));

  const hours = kstDate.getUTCHours();
  const minutes = kstDate.getUTCMinutes();

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// UTC 날짜를 한국 시간(KST) 기준 날짜로 변환 (YYYY-MM-DD)
function getKSTDateFromUTC(utcDateString) {
  const utcDate = new Date(utcDateString);
  // KST는 UTC+9
  const kstDate = new Date(utcDate.getTime() + (9 * 60 * 60 * 1000));

  const year = kstDate.getUTCFullYear();
  const month = (kstDate.getUTCMonth() + 1).toString().padStart(2, '0');
  const day = kstDate.getUTCDate().toString().padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// NBA 스케줄 데이터 가져오기 (캐시 사용)
async function fetchNBAScheduleData() {
  // 캐시 확인
  if (scheduleCache && scheduleCacheTime && (Date.now() - scheduleCacheTime < SCHEDULE_CACHE_DURATION)) {
    console.log('Using cached schedule data');
    return scheduleCache;
  }

  try {
    const url = `https://cdn.nba.com/static/json/staticData/scheduleLeagueV2.json`;
    console.log('Fetching NBA schedule from CDN...');

    const response = await axios.get(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0'
      }
    });

    const leagueSchedule = response.data.leagueSchedule;
    scheduleCache = leagueSchedule;
    scheduleCacheTime = Date.now();

    return leagueSchedule;
  } catch (error) {
    console.error('Error fetching schedule data:', error.message);
    return null;
  }
}

// NBA 공식 API에서 경기 일정 가져오기 (KST 기준)
async function fetchNBASchedule(date) {
  try {
    const leagueSchedule = await fetchNBAScheduleData();
    if (!leagueSchedule) return null;

    const gameDates = leagueSchedule.gameDates;

    // 해당 날짜(KST 기준)의 경기 찾기
    const targetDate = date; // YYYY-MM-DD 형식 (KST 기준)
    const matchingGames = [];

    // 모든 날짜의 경기를 순회하며 KST 기준 날짜가 일치하는 경기 찾기
    for (const gameDate of gameDates) {
      for (const game of gameDate.games) {
        // 경기 시간을 KST로 변환하여 날짜 확인
        const gameKSTDate = getKSTDateFromUTC(game.gameDateTimeUTC);

        if (gameKSTDate === targetDate) {
          matchingGames.push(game);
        }
      }
    }

    console.log(`Found ${matchingGames.length} games for ${targetDate} (KST)`);
    return matchingGames;
  } catch (error) {
    console.error('Error fetching NBA schedule:', error.message);
    return null;
  }
}

// OpenAI로 배당 정보 가져오기
async function fetchOddsFromOpenAI(games, date) {
  if (!games || games.length === 0) return {};

  const gamesList = games.map(g => {
    const home = getTeamInfo(g.homeTeam.teamId.toString());
    const away = getTeamInfo(g.awayTeam.teamId.toString());
    return `${away.fullName} @ ${home.fullName}`;
  }).join('\n');

  const prompt = `
오늘은 ${date}입니다.
다음 NBA 경기들의 배당률 기반 승리 확률을 알려주세요:

${gamesList}

다음 JSON 형식으로만 응답해주세요:
{
  "odds": {
    "팀이름 vs 팀이름": { "homeWinProbability": 55 }
  }
}

주의사항:
- homeWinProbability는 홈팀의 승리 확률 (0-100 사이 정수)
- 배당률이 낮은 팀(우세한 팀)이 승리 확률이 높습니다
- 최근 팀 성적, 홈/원정 기록, 부상자 현황 등을 고려해주세요
- 키 형식은 "원정팀 vs 홈팀"으로 해주세요
`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a sports betting analyst. Provide win probabilities based on current betting odds and team performance. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
    });

    const responseText = completion.choices[0].message.content;
    console.log('OpenAI odds response:', responseText);

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]).odds || {};
    }
  } catch (error) {
    console.error('Error fetching odds from OpenAI:', error.message);
  }

  return {};
}

// NBA 경기 일정 + 배당 정보 가져오기
app.get('/api/games/:date', async (req, res) => {
  try {
    const { date } = req.params; // YYYY-MM-DD 형식
    console.log(`Fetching games for date: ${date}`);

    // 1. NBA API에서 경기 일정 가져오기
    const nbaGames = await fetchNBASchedule(date);

    if (nbaGames === null) {
      // API 실패 시 OpenAI로 폴백
      console.log('NBA API failed, falling back to OpenAI...');
      return await fetchGamesFromOpenAI(date, res);
    }

    if (nbaGames.length === 0) {
      return res.json({ games: [], date });
    }

    // 2. 팀 순위 데이터 가져오기
    const standings = await fetchTeamStandings();

    // 3. OpenAI로 배당 정보 가져오기
    const odds = await fetchOddsFromOpenAI(nbaGames, date);

    // 4. 데이터 조합
    const enrichedGames = nbaGames.map((game, index) => {
      const homeTeamId = game.homeTeam.teamId.toString();
      const awayTeamId = game.awayTeam.teamId.toString();
      const homeTeamInfo = getTeamInfo(homeTeamId);
      const awayTeamInfo = getTeamInfo(awayTeamId);

      // 팀 순위 정보
      const homeStandings = standings[homeTeamId] || {};
      const awayStandings = standings[awayTeamId] || {};

      // 배당 정보 찾기
      const oddsKey = `${awayTeamInfo.fullName} vs ${homeTeamInfo.fullName}`;
      const gameOdds = odds[oddsKey] || {};

      // 경기 시간을 한국 시간으로 변환
      const gameTimeKST = convertToKST(game.gameDateTimeUTC);

      return {
        id: index + 1,
        gameId: game.gameId,
        homeTeam: {
          id: homeTeamId,
          name: homeTeamInfo.name,
          logo: homeTeamInfo.logo,
          fullName: homeTeamInfo.fullName,
          wins: homeStandings.wins || 0,
          losses: homeStandings.losses || 0,
          winPct: homeStandings.winPct || 0,
          homeRecord: homeStandings.homeRecord || '0-0',
          awayRecord: homeStandings.awayRecord || '0-0',
          lastTen: homeStandings.lastTen || '0-0',
          streak: homeStandings.streak || '-',
        },
        awayTeam: {
          id: awayTeamId,
          name: awayTeamInfo.name,
          logo: awayTeamInfo.logo,
          fullName: awayTeamInfo.fullName,
          wins: awayStandings.wins || 0,
          losses: awayStandings.losses || 0,
          winPct: awayStandings.winPct || 0,
          homeRecord: awayStandings.homeRecord || '0-0',
          awayRecord: awayStandings.awayRecord || '0-0',
          lastTen: awayStandings.lastTen || '0-0',
          streak: awayStandings.streak || '-',
        },
        winProbability: gameOdds.homeWinProbability || 50,
        gameTime: gameTimeKST,
        status: game.gameStatus,
        gameStatusText: game.gameStatusText,
      };
    });

    res.json({ games: enrichedGames, date });

  } catch (error) {
    console.error('Error fetching games:', error);
    res.status(500).json({ error: error.message, games: [] });
  }
});

// OpenAI 폴백 함수
async function fetchGamesFromOpenAI(date, res) {
  const prompt = `
오늘 날짜는 ${date}입니다.
${date}에 예정된 NBA 경기 목록과 각 경기의 배당률 기반 승리 확률을 알려주세요.

다음 JSON 형식으로만 응답해주세요 (다른 텍스트 없이):
{
  "games": [
    {
      "homeTeam": "팀 영문 전체 이름 (예: Los Angeles Lakers)",
      "awayTeam": "팀 영문 전체 이름 (예: Boston Celtics)",
      "homeWinProbability": 55,
      "gameTime": "10:00"
    }
  ]
}

주의사항:
- homeWinProbability는 홈팀의 승리 확률 (0-100 사이 정수)
- 배당률이 낮은 팀이 승리 확률이 높습니다
- 경기가 없으면 빈 배열을 반환하세요
- gameTime은 한국 시간 기준 (KST)
- 팀 이름은 반드시 NBA 공식 영문 전체 이름을 사용하세요
`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a sports data assistant that provides NBA game schedules and betting odds. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
    });

    const responseText = completion.choices[0].message.content;
    console.log('OpenAI response:', responseText);

    let gamesData;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      gamesData = JSON.parse(jsonMatch[0]);
    } else {
      return res.json({ games: [], error: 'Failed to parse response' });
    }

    const enrichedGames = gamesData.games.map((game, index) => {
      const homeTeamInfo = getTeamInfoByName(game.homeTeam);
      const awayTeamInfo = getTeamInfoByName(game.awayTeam);

      return {
        id: index + 1,
        homeTeam: {
          name: homeTeamInfo.name,
          logo: homeTeamInfo.logo,
          fullName: game.homeTeam,
        },
        awayTeam: {
          name: awayTeamInfo.name,
          logo: awayTeamInfo.logo,
          fullName: game.awayTeam,
        },
        winProbability: game.homeWinProbability,
        gameTime: game.gameTime || 'TBD',
      };
    });

    res.json({ games: enrichedGames, date });
  } catch (error) {
    console.error('OpenAI fallback error:', error);
    res.json({ games: [], error: error.message });
  }
}

// 월별 경기 스케줄 가져오기 (KST 기준)
app.get('/api/schedule/:year/:month', async (req, res) => {
  try {
    const { year, month } = req.params;

    // 캐시된 스케줄 데이터 사용
    const leagueSchedule = await fetchNBAScheduleData();

    if (!leagueSchedule) {
      throw new Error('Failed to fetch schedule data');
    }

    const gameDates = leagueSchedule.gameDates;

    const schedule = {};
    const targetYearMonth = `${year}-${month.padStart(2, '0')}`;

    // KST 기준으로 경기 수 집계
    for (const gameDate of gameDates) {
      for (const game of gameDate.games) {
        // 각 경기의 KST 날짜 계산
        const gameKSTDate = getKSTDateFromUTC(game.gameDateTimeUTC);

        if (gameKSTDate.startsWith(targetYearMonth)) {
          schedule[gameKSTDate] = (schedule[gameKSTDate] || 0) + 1;
        }
      }
    }

    res.json({ schedule });

  } catch (error) {
    console.error('Error fetching schedule:', error.message);

    // NBA API 실패 시 OpenAI로 폴백
    try {
      const prompt = `
${year}년 ${month}월의 NBA 경기 일정을 알려주세요.
각 날짜별로 몇 경기가 있는지만 알려주세요.

다음 JSON 형식으로만 응답해주세요:
{
  "schedule": {
    "${year}-${month.padStart(2, '0')}-15": 5,
    "${year}-${month.padStart(2, '0')}-16": 8
  }
}

- 키는 YYYY-MM-DD 형식
- 값은 해당 날짜의 경기 수
- 경기가 없는 날은 포함하지 마세요
`;

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a sports data assistant. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
      });

      const responseText = completion.choices[0].message.content;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const scheduleData = JSON.parse(jsonMatch[0]);
        return res.json(scheduleData);
      }
    } catch (openaiError) {
      console.error('OpenAI fallback error:', openaiError);
    }

    res.json({ schedule: {} });
  }
});

// 팀 순위 전체 가져오기
app.get('/api/standings', async (req, res) => {
  try {
    const standings = await fetchTeamStandings();

    // 팀 정보와 함께 반환
    const teamsWithStandings = Object.entries(standings).map(([teamId, stats]) => {
      const teamInfo = NBA_TEAMS[teamId] || {};
      return {
        id: teamId,
        name: teamInfo.name || 'Unknown',
        fullName: teamInfo.fullName || 'Unknown',
        logo: teamInfo.logo || '',
        ...stats,
      };
    });

    // 승률 순으로 정렬
    teamsWithStandings.sort((a, b) => b.winPct - a.winPct);

    res.json({ standings: teamsWithStandings });
  } catch (error) {
    console.error('Error fetching standings:', error);
    res.status(500).json({ error: error.message, standings: [] });
  }
});

// 특정 팀 상세 정보
app.get('/api/team/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const standings = await fetchTeamStandings();
    const teamStandings = standings[teamId] || {};
    const teamInfo = NBA_TEAMS[teamId] || {};

    res.json({
      id: teamId,
      name: teamInfo.name || 'Unknown',
      fullName: teamInfo.fullName || 'Unknown',
      logo: teamInfo.logo || '',
      ...teamStandings,
    });
  } catch (error) {
    console.error('Error fetching team:', error);
    res.status(500).json({ error: error.message });
  }
});

// 서버 상태 확인
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
