import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { GameCard } from './components/GameCard';
import { Calendar } from './components/Calendar';
import { DateNavigator } from './components/DateNavigator';
import { GameDetailModal } from './components/GameDetailModal';
import { fetchGames, fetchSchedule, type Game } from './api/games';

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [games, setGames] = useState<Game[]>([]);
  const [gamesSchedule, setGamesSchedule] = useState<{ [date: string]: number }>({});
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  // 경기 데이터 가져오기
  const loadGames = useCallback(async (date: Date) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchGames(date);
      if (response.error) {
        setError(response.error);
      }
      setGames(response.games);
      setLastUpdated(new Date());
    } catch (err) {
      setError('경기 데이터를 불러오는데 실패했습니다.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 스케줄 데이터 가져오기
  const loadSchedule = useCallback(async (year: number, month: number) => {
    try {
      const response = await fetchSchedule(year, month);
      setGamesSchedule(response.schedule);
    } catch (err) {
      console.error('Failed to load schedule:', err);
    }
  }, []);

  // 초기 로딩
  useEffect(() => {
    loadGames(currentDate);
    loadSchedule(currentDate.getFullYear(), currentDate.getMonth() + 1);
  }, []);

  // 새로고침
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadGames(currentDate);
    setIsRefreshing(false);
  };

  // 날짜 변경
  const handleDateChange = async (newDate: Date) => {
    setCurrentDate(newDate);
    await loadGames(newDate);

    // 월이 바뀌면 스케줄도 다시 로드
    if (newDate.getMonth() !== currentDate.getMonth() ||
        newDate.getFullYear() !== currentDate.getFullYear()) {
      await loadSchedule(newDate.getFullYear(), newDate.getMonth() + 1);
    }
  };

  // 캘린더에서 날짜 선택
  const handleDateSelect = async (date: Date) => {
    setCurrentDate(date);
    await loadGames(date);
  };

  // 경기 클릭 핸들러
  const handleGameClick = (game: Game) => {
    setSelectedGame(game);
  };

  // 모달 닫기
  const handleCloseModal = () => {
    setSelectedGame(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow-sm">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">NBA 경기 예측</h1>
            <div className="flex items-center gap-4">
              {lastUpdated && (
                <span className="text-sm text-gray-500">
                  마지막 업데이트: {lastUpdated.toLocaleTimeString('ko-KR')}
                </span>
              )}
              <button
                onClick={handleRefresh}
                disabled={isRefreshing || isLoading}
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
              {/* 로딩 상태 */}
              {isLoading ? (
                <div className="py-12 text-center text-gray-500">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
                  <p>경기 정보를 불러오는 중...</p>
                  <p className="text-sm mt-2">NBA 데이터를 가져오고 있습니다</p>
                </div>
              ) : error ? (
                <div className="py-12 text-center text-red-500">
                  <p>오류가 발생했습니다</p>
                  <p className="text-sm mt-2">{error}</p>
                  <button
                    onClick={handleRefresh}
                    className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                  >
                    다시 시도
                  </button>
                </div>
              ) : games.length > 0 ? (
                games.map((game) => (
                  <GameCard
                    key={game.id}
                    homeTeam={{
                      name: game.homeTeam.name,
                      logo: game.homeTeam.logo,
                      wins: game.homeTeam.wins,
                      losses: game.homeTeam.losses,
                      lastTen: game.homeTeam.lastTen,
                      streak: game.homeTeam.streak,
                    }}
                    awayTeam={{
                      name: game.awayTeam.name,
                      logo: game.awayTeam.logo,
                      wins: game.awayTeam.wins,
                      losses: game.awayTeam.losses,
                      lastTen: game.awayTeam.lastTen,
                      streak: game.awayTeam.streak,
                    }}
                    winProbability={game.winProbability}
                    gameTime={game.gameTime}
                    onClick={() => handleGameClick(game)}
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
                현재 표시된 예측은 OpenAI GPT-4o-mini 모델이 분석한 배당률 기반 승리 확률입니다.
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

      {/* 경기 상세 모달 */}
      {selectedGame && (
        <GameDetailModal game={selectedGame} onClose={handleCloseModal} />
      )}
    </div>
  );
}
