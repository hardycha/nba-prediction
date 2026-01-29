interface Team {
  name: string;
  logo: string;
  wins?: number;
  losses?: number;
  lastTen?: string;
  streak?: string;
}

interface GameCardProps {
  homeTeam: Team;
  awayTeam: Team;
  winProbability: number; // 홈팀 승률 (0-100)
  gameTime?: string;
  onClick?: () => void;
}

export function GameCard({ homeTeam, awayTeam, winProbability, gameTime, onClick }: GameCardProps) {
  const awayWinProbability = 100 - winProbability;
  const isHomeWinning = winProbability > 50;
  const predictedWinner = isHomeWinning ? homeTeam.name : awayTeam.name;
  const predictedWinProbability = Math.max(winProbability, awayWinProbability);

  // 팀 성적 포맷
  const formatRecord = (wins?: number, losses?: number) => {
    if (wins === undefined || losses === undefined) return '';
    return `${wins}승 ${losses}패`;
  };

  return (
    <div
      className={`bg-white border-b border-gray-200 ${onClick ? 'cursor-pointer hover:bg-gray-50 transition-colors' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between py-6 px-4">
        {/* 경기 정보 */}
        <div className="flex-1 flex flex-col gap-3">
          {/* 팀 정보 */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6">
            {/* 홈팀 */}
            <div className="flex items-center gap-3 justify-end">
              <div className="text-right">
                <span className="text-sm font-medium text-gray-700">{homeTeam.name}</span>
                <span className="block text-xs text-gray-400">HOME</span>
                {homeTeam.wins !== undefined && (
                  <span className="block text-xs text-gray-500 mt-1">
                    {formatRecord(homeTeam.wins, homeTeam.losses)}
                  </span>
                )}
              </div>
              <div className="w-16 h-16 flex items-center justify-center">
                <img src={homeTeam.logo} alt={homeTeam.name} className="w-full h-full object-contain" />
              </div>
            </div>

            {/* VS 및 경기 시간 */}
            <div className="flex flex-col items-center px-4">
              <span className="text-2xl font-bold text-gray-400">VS</span>
              {gameTime && (
                <span className="text-sm text-gray-500 mt-1">{gameTime}</span>
              )}
            </div>

            {/* 원정팀 */}
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 flex items-center justify-center">
                <img src={awayTeam.logo} alt={awayTeam.name} className="w-full h-full object-contain" />
              </div>
              <div className="text-left">
                <span className="text-sm font-medium text-gray-700">{awayTeam.name}</span>
                <span className="block text-xs text-gray-400">AWAY</span>
                {awayTeam.wins !== undefined && (
                  <span className="block text-xs text-gray-500 mt-1">
                    {formatRecord(awayTeam.wins, awayTeam.losses)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 승률 프로그레스 바 */}
          <div className="px-4">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-medium ${isHomeWinning ? 'text-blue-600' : 'text-gray-400'}`}>
                {winProbability}%
              </span>
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                  style={{ width: `${winProbability}%` }}
                />
              </div>
              <span className={`text-xs font-medium ${!isHomeWinning ? 'text-red-600' : 'text-gray-400'}`}>
                {awayWinProbability}%
              </span>
            </div>
          </div>
        </div>

        {/* 승리 예상 */}
        <div className="ml-8 text-right min-w-[120px]">
          <div className="text-sm text-gray-500 mb-1">승리 예상</div>
          <div className="font-bold text-lg text-gray-900">{predictedWinner}</div>
          <div className={`text-sm font-medium ${isHomeWinning ? 'text-blue-600' : 'text-red-600'}`}>
            {predictedWinProbability}%
          </div>
          {onClick && (
            <div className="text-xs text-gray-400 mt-2">클릭하여 상세보기</div>
          )}
        </div>
      </div>
    </div>
  );
}
