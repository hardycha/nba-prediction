import { X } from 'lucide-react';
import type { Game } from '../api/games';

interface GameDetailModalProps {
  game: Game;
  onClose: () => void;
}

export function GameDetailModal({ game, onClose }: GameDetailModalProps) {
  const { homeTeam, awayTeam, winProbability, gameTime } = game;
  const awayWinProbability = 100 - winProbability;
  const isHomeWinning = winProbability > 50;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900">경기 상세 정보</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 경기 시간 */}
        <div className="text-center py-4 bg-gray-50">
          <span className="text-lg font-medium text-gray-700">
            경기 시간: {gameTime} (KST)
          </span>
        </div>

        {/* 팀 비교 */}
        <div className="p-6">
          <div className="grid grid-cols-[1fr_auto_1fr] gap-6 items-center mb-8">
            {/* 홈팀 */}
            <div className="text-center">
              <img
                src={homeTeam.logo}
                alt={homeTeam.name}
                className="w-24 h-24 mx-auto mb-3"
              />
              <h3 className="text-lg font-bold text-gray-900">{homeTeam.name}</h3>
              <p className="text-sm text-gray-500">{homeTeam.fullName}</p>
              <p className="text-xs text-gray-400 mt-1">HOME</p>
            </div>

            {/* VS */}
            <div className="text-3xl font-bold text-gray-300">VS</div>

            {/* 원정팀 */}
            <div className="text-center">
              <img
                src={awayTeam.logo}
                alt={awayTeam.name}
                className="w-24 h-24 mx-auto mb-3"
              />
              <h3 className="text-lg font-bold text-gray-900">{awayTeam.name}</h3>
              <p className="text-sm text-gray-500">{awayTeam.fullName}</p>
              <p className="text-xs text-gray-400 mt-1">AWAY</p>
            </div>
          </div>

          {/* 승률 비교 바 */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className={`font-bold ${isHomeWinning ? 'text-blue-600' : 'text-gray-500'}`}>
                {winProbability}%
              </span>
              <span className="text-gray-500">승리 확률</span>
              <span className={`font-bold ${!isHomeWinning ? 'text-red-600' : 'text-gray-500'}`}>
                {awayWinProbability}%
              </span>
            </div>
            <div className="h-4 bg-gray-200 rounded-full overflow-hidden flex">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
                style={{ width: `${winProbability}%` }}
              />
              <div
                className="bg-gradient-to-r from-red-500 to-red-600 transition-all duration-500"
                style={{ width: `${awayWinProbability}%` }}
              />
            </div>
          </div>

          {/* 팀 성적 비교 */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-bold text-gray-900 mb-4 text-center">시즌 성적 비교</h4>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500">
                  <th className="text-left py-2">{homeTeam.name}</th>
                  <th className="text-center py-2">항목</th>
                  <th className="text-right py-2">{awayTeam.name}</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr className="border-t border-gray-200">
                  <td className="py-2 font-medium">
                    {homeTeam.wins || 0}승 {homeTeam.losses || 0}패
                  </td>
                  <td className="py-2 text-center text-gray-500">시즌 성적</td>
                  <td className="py-2 text-right font-medium">
                    {awayTeam.wins || 0}승 {awayTeam.losses || 0}패
                  </td>
                </tr>
                <tr className="border-t border-gray-200">
                  <td className="py-2">{homeTeam.homeRecord || '-'}</td>
                  <td className="py-2 text-center text-gray-500">홈 성적</td>
                  <td className="py-2 text-right">{awayTeam.homeRecord || '-'}</td>
                </tr>
                <tr className="border-t border-gray-200">
                  <td className="py-2">{homeTeam.awayRecord || '-'}</td>
                  <td className="py-2 text-center text-gray-500">원정 성적</td>
                  <td className="py-2 text-right">{awayTeam.awayRecord || '-'}</td>
                </tr>
                <tr className="border-t border-gray-200">
                  <td className="py-2">{homeTeam.lastTen || '-'}</td>
                  <td className="py-2 text-center text-gray-500">최근 10경기</td>
                  <td className="py-2 text-right">{awayTeam.lastTen || '-'}</td>
                </tr>
                <tr className="border-t border-gray-200">
                  <td className="py-2">{homeTeam.streak || '-'}</td>
                  <td className="py-2 text-center text-gray-500">연속</td>
                  <td className="py-2 text-right">{awayTeam.streak || '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 예측 결과 */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg text-center">
            <p className="text-sm text-blue-700 mb-2">AI 예측 결과</p>
            <p className="text-2xl font-bold text-blue-900">
              {isHomeWinning ? homeTeam.name : awayTeam.name} 승리
            </p>
            <p className="text-blue-600 mt-1">
              예상 승률 {Math.max(winProbability, awayWinProbability)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
