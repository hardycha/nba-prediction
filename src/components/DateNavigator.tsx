import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface DateNavigatorProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

export function DateNavigator({ currentDate, onDateChange }: DateNavigatorProps) {
  const formatDate = (date: Date) => {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
    const dayOfWeek = weekDays[date.getDay()];
    return `${month}월 ${day}일 ${dayOfWeek}요일`;
  };

  const addDays = (days: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + days);
    onDateChange(newDate);
  };

  return (
    <div className="bg-gray-100 border-b border-gray-200 py-4 px-6">
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => addDays(-30)}
          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          aria-label="30일 전"
        >
          <ChevronsLeft className="w-5 h-5" />
          <ChevronsLeft className="w-5 h-5 -ml-4" />
        </button>
        <button
          onClick={() => addDays(-7)}
          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          aria-label="7일 전"
        >
          <ChevronsLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => addDays(-1)}
          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          aria-label="1일 전"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="min-w-[200px] text-center">
          <span className="text-lg font-medium text-gray-800">{formatDate(currentDate)}</span>
        </div>

        <button
          onClick={() => addDays(1)}
          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          aria-label="1일 후"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <button
          onClick={() => addDays(7)}
          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          aria-label="7일 후"
        >
          <ChevronsRight className="w-5 h-5" />
        </button>
        <button
          onClick={() => addDays(30)}
          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          aria-label="30일 후"
        >
          <ChevronsRight className="w-5 h-5" />
          <ChevronsRight className="w-5 h-5 -ml-4" />
        </button>
      </div>
    </div>
  );
}
