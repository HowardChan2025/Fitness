import { useState, useRef } from 'react';
import { useDietRecords, useUser } from '@/hooks/useStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { recognizeFood, searchFood } from '@/lib/ai';
import { addDietRecord } from '@/lib/db';
import { toast } from 'sonner';
import type { Food } from '@/types';

export function DietPage() {
  const { records, refresh } = useDietRecords();
  const { user } = useUser();
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<Food[]>([]);
  const [selectedFoods, setSelectedFoods] = useState<Food[]>([]);
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [isRecognizing, setIsRecognizing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 计算今日营养摄入
  const todayCalories = records.reduce((sum, r) => sum + r.totalCalories, 0);
  const todayProtein = records.reduce((sum, r) => sum + r.totalProtein, 0);
  const todayCarbs = records.reduce((sum, r) => sum + r.totalCarbs, 0);
  const todayFat = records.reduce((sum, r) => sum + r.totalFat, 0);

  // 搜索食物
  const handleSearch = () => {
    if (!searchKeyword.trim()) return;
    const results = searchFood(searchKeyword);
    setSearchResults(results);
  };

  // 选择食物
  const selectFood = (food: Food) => {
    setSelectedFoods([...selectedFoods, food]);
    setSearchResults([]);
    setSearchKeyword('');
  };

  // 移除食物
  const removeFood = (index: number) => {
    setSelectedFoods(selectedFoods.filter((_, i) => i !== index));
  };

  // 保存饮食记录
  const saveDietRecord = async () => {
    if (selectedFoods.length === 0) {
      toast.error('请至少选择一种食物');
      return;
    }

    const record = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      mealType,
      foods: selectedFoods,
      totalCalories: selectedFoods.reduce((sum, f) => sum + f.calories, 0),
      totalProtein: selectedFoods.reduce((sum, f) => sum + f.protein, 0),
      totalCarbs: selectedFoods.reduce((sum, f) => sum + f.carbs, 0),
      totalFat: selectedFoods.reduce((sum, f) => sum + f.fat, 0),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };

    await addDietRecord(record);
    await refresh();
    
    setSelectedFoods([]);
    setIsCameraOpen(false);
    toast.success('饮食记录已保存');
  };

  // 处理图片上传（模拟识别）
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsRecognizing(true);
    
    try {
      // 模拟图像识别
      const recognizedFoods = await recognizeFood('');
      setSelectedFoods(recognizedFoods);
      toast.success(`识别出 ${recognizedFoods.length} 种食物`);
    } catch (error) {
      toast.error('识别失败，请手动添加');
    } finally {
      setIsRecognizing(false);
    }
  };

  // 获取餐次名称
  const getMealName = (type: string) => {
    const names: Record<string, string> = {
      breakfast: '早餐',
      lunch: '午餐',
      dinner: '晚餐',
      snack: '加餐',
    };
    return names[type] || type;
  };

  // 获取餐次图标
  const getMealIcon = (type: string) => {
    const icons: Record<string, string> = {
      breakfast: '🍳',
      lunch: '🍱',
      dinner: '🥗',
      snack: '🍎',
    };
    return icons[type] || '🍽️';
  };

  return (
    <div className="p-4 space-y-4">
      {/* 头部 */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">饮食记录</h1>
        <button
          onClick={() => setIsCameraOpen(true)}
          className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center"
        >
          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>

      {/* 今日摄入概览 */}
      <Card className="p-4">
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm text-gray-500">今日摄入</div>
          <div className="text-sm text-emerald-600">目标 {user?.targetCalories}</div>
        </div>
        <div className="flex items-end gap-2 mb-4">
          <span className="text-3xl font-bold">{Math.round(todayCalories)}</span>
          <span className="text-gray-500 mb-1">/ {user?.targetCalories} kcal</span>
        </div>
        
        {/* 营养进度条 */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">蛋白质</span>
              <span className="font-medium">{Math.round(todayProtein)}g / {user?.targetProtein}g</span>
            </div>
            <Progress 
              value={user ? (todayProtein / user.targetProtein) * 100 : 0} 
              className="h-2 bg-gray-100"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">碳水</span>
              <span className="font-medium">{Math.round(todayCarbs)}g / {user?.targetCarbs}g</span>
            </div>
            <Progress 
              value={user ? (todayCarbs / user.targetCarbs) * 100 : 0} 
              className="h-2 bg-gray-100"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">脂肪</span>
              <span className="font-medium">{Math.round(todayFat)}g / {user?.targetFat}g</span>
            </div>
            <Progress 
              value={user ? (todayFat / user.targetFat) * 100 : 0} 
              className="h-2 bg-gray-100"
            />
          </div>
        </div>
      </Card>

      {/* 今日饮食列表 */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">今日饮食</h3>
        {records.length > 0 ? (
          <div className="space-y-4">
            {records.map((record) => (
              <div key={record.id} className="flex gap-3">
                <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                  {getMealIcon(record.mealType)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <span className="font-medium">{getMealName(record.mealType)}</span>
                    <span className="text-gray-600">{record.totalCalories} kcal</span>
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-1">
                    {record.foods.map(f => f.name).join('、')}
                  </p>
                  <p className="text-xs text-gray-400">{record.time}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-center py-4">今天还没有记录饮食</p>
        )}
      </Card>

      {/* 添加记录按钮 */}
      <Button 
        className="w-full bg-emerald-500 hover:bg-emerald-600"
        onClick={() => setIsCameraOpen(true)}
      >
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        记录饮食
      </Button>

      {/* 记录弹窗 */}
      <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>记录饮食</DialogTitle>
          </DialogHeader>
          
          {/* 餐次选择 */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setMealType(type)}
                className={`p-3 rounded-xl text-center transition ${
                  mealType === type 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <div className="text-2xl mb-1">{getMealIcon(type)}</div>
                <div className="text-xs">{getMealName(type)}</div>
              </button>
            ))}
          </div>

          {/* 拍照识别 */}
          <div className="mb-4">
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageUpload}
              className="hidden"
            />
            <Button
              variant="outline"
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
              disabled={isRecognizing}
            >
              {isRecognizing ? (
                <>
                  <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mr-2" />
                  识别中...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  拍照识别
                </>
              )}
            </Button>
          </div>

          {/* 搜索添加 */}
          <div className="mb-4">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="搜索食物..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button variant="outline" onClick={handleSearch}>
                搜索
              </Button>
            </div>
            
            {/* 搜索结果 */}
            {searchResults.length > 0 && (
              <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                {searchResults.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => selectFood(food)}
                    className="w-full p-3 bg-gray-50 rounded-lg text-left hover:bg-emerald-50 transition"
                  >
                    <div className="flex justify-between">
                      <span className="font-medium">{food.name}</span>
                      <span className="text-gray-600">{food.calories} kcal</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      蛋白质 {food.protein}g · 碳水 {food.carbs}g · 脂肪 {food.fat}g
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 已选食物 */}
          {selectedFoods.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">已选食物</p>
              <div className="space-y-2">
                {selectedFoods.map((food, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
                    <div>
                      <span className="font-medium">{food.name}</span>
                      <span className="text-sm text-gray-500 ml-2">{food.calories} kcal</span>
                    </div>
                    <button
                      onClick={() => removeFood(index)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">总计</span>
                  <span className="font-semibold">
                    {selectedFoods.reduce((sum, f) => sum + f.calories, 0)} kcal
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 保存按钮 */}
          <Button 
            className="w-full bg-emerald-500 hover:bg-emerald-600"
            onClick={saveDietRecord}
            disabled={selectedFoods.length === 0}
          >
            保存记录
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
