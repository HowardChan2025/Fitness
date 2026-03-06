import { useEffect, useState } from 'react';
import { useTodayData, useUser, useWorkoutRecords, useDietRecords } from '@/hooks/useStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface HomePageProps {
  onQuickRecord: (type: 'voice' | 'camera') => void;
  onNavigate: (tab: 'home' | 'workout' | 'diet' | 'data' | 'profile') => void;
}

export function HomePage({ onQuickRecord, onNavigate }: HomePageProps) {
  const { user } = useUser();
  const { overview, loading } = useTodayData();
  const { records: workoutRecords } = useWorkoutRecords();
  const { records: dietRecords } = useDietRecords();
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('早上好');
    else if (hour < 18) setGreeting('下午好');
    else setGreeting('晚上好');
  }, []);

  // 计算环形图参数
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference * (1 - Math.min(overview.calorieDeficit / 500, 1));

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          <div className="h-48 bg-gray-200 rounded-xl"></div>
          <div className="h-32 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* 头部问候 */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-gray-500 text-sm">{greeting}，</p>
          <h1 className="text-xl font-bold">{user?.name || '健身达人'} 💪</h1>
        </div>
        <button 
          onClick={() => onNavigate('profile')}
          className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center"
        >
          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </button>
      </div>

      {/* 热量环形图 */}
      <Card className="p-6 text-center">
        <p className="text-sm text-gray-500 mb-4">今日热量缺口</p>
        <div className="relative w-40 h-40 mx-auto">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="#e5e7eb"
              strokeWidth="12"
              fill="none"
            />
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="#10b981"
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-emerald-600">
              {overview.calorieDeficit > 0 ? '+' : ''}{overview.calorieDeficit}
            </span>
            <span className="text-xs text-gray-500">kcal</span>
          </div>
        </div>
        <div className="flex justify-center gap-8 mt-4 text-sm">
          <div className="text-center">
            <p className="text-orange-500 font-semibold">{Math.round(overview.caloriesConsumed)}</p>
            <p className="text-gray-400 text-xs">摄入</p>
          </div>
          <div className="text-center">
            <p className="text-blue-500 font-semibold">{Math.round(overview.caloriesBurned)}</p>
            <p className="text-gray-400 text-xs">消耗</p>
          </div>
        </div>
      </Card>

      {/* 今日训练 */}
      <Card className="p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">今日训练</h3>
          {workoutRecords.length > 0 ? (
            <span className="text-emerald-600 text-sm">进行中</span>
          ) : (
            <span className="text-gray-400 text-sm">未开始</span>
          )}
        </div>
        {workoutRecords.length > 0 ? (
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-medium">今日训练</p>
              <p className="text-sm text-gray-500">已完成 {workoutRecords.length} 个动作</p>
            </div>
            <Button 
              size="sm" 
              className="bg-emerald-500 hover:bg-emerald-600"
              onClick={() => onNavigate('workout')}
            >
              继续
            </Button>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-gray-400 text-sm mb-3">今天还没有开始训练</p>
            <Button 
              className="bg-emerald-500 hover:bg-emerald-600"
              onClick={() => onNavigate('workout')}
            >
              开始训练
            </Button>
          </div>
        )}
      </Card>

      {/* 今日饮食 */}
      <Card className="p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">今日饮食</h3>
          <span className="text-gray-400 text-sm">{dietRecords.length} 餐</span>
        </div>
        
        {/* 营养进度条 */}
        <div className="space-y-3 mb-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">蛋白质</span>
              <span className="font-medium">{Math.round(overview.protein)}g / {user?.targetProtein}g</span>
            </div>
            <Progress 
              value={user ? (overview.protein / user.targetProtein) * 100 : 0} 
              className="h-2 bg-gray-100"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">碳水</span>
              <span className="font-medium">{Math.round(overview.carbs)}g / {user?.targetCarbs}g</span>
            </div>
            <Progress 
              value={user ? (overview.carbs / user.targetCarbs) * 100 : 0} 
              className="h-2 bg-gray-100"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">脂肪</span>
              <span className="font-medium">{Math.round(overview.fat)}g / {user?.targetFat}g</span>
            </div>
            <Progress 
              value={user ? (overview.fat / user.targetFat) * 100 : 0} 
              className="h-2 bg-gray-100"
            />
          </div>
        </div>

        {/* 今日饮食列表 */}
        {dietRecords.length > 0 ? (
          <div className="space-y-2">
            {dietRecords.slice(0, 3).map((record) => (
              <div key={record.id} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {record.mealType === 'breakfast' && '早餐'}
                  {record.mealType === 'lunch' && '午餐'}
                  {record.mealType === 'dinner' && '晚餐'}
                  {record.mealType === 'snack' && '加餐'}
                </span>
                <span className="font-medium">{record.totalCalories} kcal</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm text-center py-2">今天还没有记录饮食</p>
        )}
      </Card>

      {/* 快速记录 */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl p-4 text-white">
        <p className="font-semibold mb-3">快速记录</p>
        <div className="flex gap-3">
          <button
            onClick={() => onQuickRecord('voice')}
            className="flex-1 bg-white/20 rounded-xl py-3 text-sm font-medium flex items-center justify-center gap-2 hover:bg-white/30 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            语音记训练
          </button>
          <button
            onClick={() => onQuickRecord('camera')}
            className="flex-1 bg-white/20 rounded-xl py-3 text-sm font-medium flex items-center justify-center gap-2 hover:bg-white/30 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            拍照记饮食
          </button>
        </div>
      </div>
    </div>
  );
}
