import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { GameCard } from './components/GameCard';
import { Calendar } from './components/Calendar';
import { DateNavigator } from './components/DateNavigator';

// Mock 데이터 - 실제로는 API에서 가져올 예정
const generateMockGames = (_date: Date) => {
  const teams = [
    { name: '포틀랜드', logo: 'https://cdn.nba.com/logos/nba/1610612757/primary/L/logo.svg' },
    { name: '워싱턴', logo: 'https://cdn.nba.com/logos/nba/1610612764/primary/L/logo.svg' },
    { name: '새크라멘토', logo: 'https://cdn.nba.com/logos/nba/1610612758/primary/L/logo.svg' },
    { name: '뉴욕', logo: 'https://cdn.nba.com/logos/nba/1610612752/primary/L/logo.svg' },
    { name: '밀워키', logo: 'https://cdn.nba.com/logos/nba/1610612749/primary/L/logo.svg' },
    { name: '필라델피아', logo: 'https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg' },
    { name: '뉴올리언스', logo: 'https://cdn.nba.com/logos/nba/1610612740/primary/L/logo.svg' },
    { name: '오클라호마시티', logo: 'https://cdn.nba.com/logos/nba/1610612760/primary/L/logo.svg' },
    { name: '디트로이트', logo: 'https://cdn.nba.com/logos/nba/1610612765/primary/L/logo.svg' },
    { name: '덴버', logo: 'https://cdn.nba.com/logos/nba/1610612743/primary/L/logo.svg' },
  ];

  return [
    {
      id: 1,
      homeTeam: teams[0],
      awayTeam: teams[1],
      homeScore: 111,
      awayScore: 115,
      winProbability: 11,
      totalPoints: 226,
    },
    {
      id: 2,
      homeTeam: teams[2],
      awayTeam: teams[3],
      homeScore: 87,
      awayScore: 103,
      winProbability: 5,
      totalPoints: 190,
    },
    {
      id: 3,
      homeTeam: teams[4],
      awayTeam: teams[5],
      homeScore: 122,
      awayScore: 139,
      winProbability: 7,
      totalPoints: 261,
    },
    {
      id: 4,
      homeTeam: teams[6],
      awayTeam: teams[7],
      homeScore: 95,
      awayScore: 104,
      winProbability: 3,
      totalPoints: 199,
    },
    {
      id: 5,
      homeTeam: teams[8],
      awayTeam: teams[9],
      homeScore: 109,
      awayScore: 107,
      winProbability: 73,
      totalPoints: 216,
    },
  ];
};

// 캘린더용 경기 스케줄 Mock 데이터
const generateMockSchedule = () => {
  const schedule: { [date: string]: number } = {};
  const baseDate = new Date(2026, 0, 1); // 2026년 1월 1일

  for (let i = 0; i < 31; i++) {
    const date = new Date(baseDate);
    date.setDate(baseDate.getDate() + i);
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')}`;

    // 랜덤하게 0-10개의 경기 배정
    const gamesCount = Math.floor(Math.random() * 11);
    if (gamesCount > 0) {
      schedule[dateKey] = gamesCount;
    }
  }

  // 오늘 날짜에는 5경기 고정
  schedule['2026-01-28'] = 5;

  return schedule;
};

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 28)); // 2026년 1월 28일
  const [games, setGames] = useState(generateMockGames(currentDate));
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const gamesSchedule = generateMockSchedule();

  const handleRefresh = () => {
    setIsRefreshing(true);
    // API 호출 시뮬레이션
    setTimeout(() => {
      setGames(generateMockGames(currentDate));
      setLastUpdated(new Date());
      setIsRefreshing(false);
    }, 1000);
  };

  const handleDateChange = (newDate: Date) => {
    setCurrentDate(newDate);
    setGames(generateMockGames(newDate));
  };

  const handleDateSelect = (date: Date) => {
    setCurrentDate(date);
    setGames(generateMockGames(date));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow-sm">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">NBA 경기 예측</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">
                마지막 업데이트: {lastUpdated.toLocaleTimeString('ko-KR')}
              </span>
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                새로고침
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 날짜 네비게이터 */}
      <DateNavigator currentDate={currentDate} onDateChange={handleDateChange} />

      {/* 메인 컨텐츠 */}
      <div className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
          {/* 경기 목록 */}
          <div>
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* 경기 카드들 */}
              {games.length > 0 ? (
                games.map((game) => (
                  <GameCard
                    key={game.id}
                    homeTeam={{
                      name: game.homeTeam.name,
                      logo: game.homeTeam.logo,
                      score: game.homeScore,
                    }}
                    awayTeam={{
                      name: game.awayTeam.name,
                      logo: game.awayTeam.logo,
                      score: game.awayScore,
                    }}
                    winProbability={game.winProbability}
                    totalPoints={game.totalPoints}
                  />
                ))
              ) : (
                <div className="py-12 text-center text-gray-500">
                  <p>이 날짜에는 예정된 경기가 없습니다.</p>
                </div>
              )}
            </div>

            {/* 예측 정보 */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">예측 알고리즘 정보</h3>
              <p className="text-sm text-blue-700">
                현재 표시된 예측은 과거 경기 데이터, 팀 성적, 선수 컨디션 등을 분석한 AI 모델의 결과입니다.
                실제 경기 결과와 다를 수 있으니 참고용으로만 활용하시기 바랍니다.
              </p>
            </div>
          </div>

          {/* 캘린더 */}
          <div className="lg:sticky lg:top-8 h-fit">
            <Calendar gamesSchedule={gamesSchedule} onDateSelect={handleDateSelect} />
          </div>
        </div>
      </div>
    </div>
  );
}
