import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
  gamesSchedule: { [date: string]: number }; // date: number of games
  onDateSelect?: (date: Date) => void;
}

export function Calendar({ gamesSchedule, onDateSelect }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 28)); // 2026년 1월 28일

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const formatDateKey = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const weekDays = ['일', '월', '화', '수', '목', '금', '토'];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">
          {currentDate.getFullYear()}년 {currentDate.getMonth() + 1}월
        </h2>
        <div className="flex gap-2">
          <button
            onClick={previousMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="이전 달"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="다음 달"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 mb-2">
        {weekDays.map((day, index) => (
          <div
            key={day}
            className={`text-center text-sm font-medium py-2 ${
              index === 0 ? 'text-red-500' : index === 6 ? 'text-blue-500' : 'text-gray-600'
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* 날짜 그리드 */}
      <div className="grid grid-cols-7 gap-1">
        {/* 빈 칸 */}
        {Array.from({ length: startingDayOfWeek }).map((_, index) => (
          <div key={`empty-${index}`} className="aspect-square" />
        ))}

        {/* 날짜 */}
        {Array.from({ length: daysInMonth }).map((_, index) => {
          const day = index + 1;
          const dateKey = formatDateKey(currentDate.getFullYear(), currentDate.getMonth(), day);
          const gamesCount = gamesSchedule[dateKey] || 0;
          const dayOfWeek = (startingDayOfWeek + index) % 7;
          const isToday =
            day === 28 && currentDate.getMonth() === 0 && currentDate.getFullYear() === 2026;

          return (
            <button
              key={day}
              onClick={() => {
                const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                onDateSelect?.(selectedDate);
              }}
              className={`aspect-square p-1 rounded-lg hover:bg-gray-100 transition-colors relative ${
                isToday ? 'bg-blue-50 ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="flex flex-col items-center justify-center h-full">
                <span
                  className={`text-sm ${
                    dayOfWeek === 0
                      ? 'text-red-500'
                      : dayOfWeek === 6
                      ? 'text-blue-500'
                      : 'text-gray-700'
                  } ${isToday ? 'font-bold' : ''}`}
                >
                  {day}
                </span>
                {gamesCount > 0 && (
                  <span className="text-xs text-blue-600 font-medium mt-1">{gamesCount}경기</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
