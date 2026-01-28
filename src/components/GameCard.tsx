interface Team {
  name: string;
  logo: string;
  score: number;
}

interface GameCardProps {
  homeTeam: Team;
  awayTeam: Team;
  winProbability: number; // 홈팀 승률 (0-100)
  totalPoints: number;
}

export function GameCard({ homeTeam, awayTeam, winProbability, totalPoints: _totalPoints }: GameCardProps) {
  const awayWinProbability = 100 - winProbability;
  const isHomeWinning = winProbability > 50;
  const predictedWinner = isHomeWinning ? homeTeam.name : awayTeam.name;
  const predictedWinProbability = Math.max(winProbability, awayWinProbability);

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="flex items-center justify-between py-6 px-4">
        {/* 경기 정보 */}
        <div className="flex-1 flex flex-col gap-3">
          {/* 팀 정보 및 점수 */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-6">
            {/* 홈팀 */}
            <div className="flex items-center gap-3 justify-end">
              <div className="text-right">
                <span className="text-sm font-medium text-gray-700">{homeTeam.name}</span>
              </div>
              <div className="w-16 h-16 flex items-center justify-center">
                <img src={homeTeam.logo} alt={homeTeam.name} className="w-full h-full object-contain" />
              </div>
            </div>

            {/* 점수 */}
            <div className="flex items-center gap-2 px-4">
              <span className={`text-3xl ${isHomeWinning ? 'font-bold text-gray-900' : 'text-gray-400'}`}>
                {homeTeam.score}
              </span>
              <span className="text-2xl text-gray-400">:</span>
              <span className={`text-3xl ${!isHomeWinning ? 'font-bold text-gray-900' : 'text-gray-400'}`}>
                {awayTeam.score}
              </span>
            </div>

            {/* 원정팀 */}
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 flex items-center justify-center">
                <img src={awayTeam.logo} alt={awayTeam.name} className="w-full h-full object-contain" />
              </div>
              <div className="text-left">
                <span className="text-sm font-medium text-gray-700">{awayTeam.name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 승리 예상 */}
        <div className="ml-8 text-right min-w-[120px]">
          <div className="text-sm text-gray-500 mb-1">승리 예상</div>
          <div className="font-bold text-lg text-gray-900">{predictedWinner}</div>
          <div className="text-sm text-blue-600 font-medium">{predictedWinProbability}%</div>
        </div>
      </div>
    </div>
  );
}
