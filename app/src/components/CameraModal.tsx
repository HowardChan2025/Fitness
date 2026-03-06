import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { recognizeFood, searchFood } from '@/lib/ai';
import { addDietRecord } from '@/lib/db';
import { toast } from 'sonner';
import type { Food } from '@/types';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CameraModal({ isOpen, onClose }: CameraModalProps) {
  const [step, setStep] = useState<'select-meal' | 'capture' | 'confirm'>('select-meal');
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [recognizedFoods, setRecognizedFoods] = useState<Food[]>([]);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<Food[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // 选择餐次
  const selectMeal = (type: typeof mealType) => {
    setMealType(type);
    setStep('capture');
  };

  // 处理图片上传
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 显示预览
    const reader = new FileReader();
    reader.onload = (event) => {
      setCapturedImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    // 识别食物
    setIsRecognizing(true);
    try {
      const foods = await recognizeFood('');
      setRecognizedFoods(foods);
      setStep('confirm');
    } catch (error) {
      toast.error('识别失败，请手动添加');
    } finally {
      setIsRecognizing(false);
    }
  };

  // 搜索食物
  const handleSearch = () => {
    if (!searchKeyword.trim()) return;
    const results = searchFood(searchKeyword);
    setSearchResults(results);
  };

  // 添加食物
  const addFood = (food: Food) => {
    setRecognizedFoods([...recognizedFoods, food]);
    setSearchResults([]);
    setSearchKeyword('');
  };

  // 移除食物
  const removeFood = (index: number) => {
    setRecognizedFoods(recognizedFoods.filter((_, i) => i !== index));
  };

  // 保存记录
  const saveRecord = async () => {
    if (recognizedFoods.length === 0) {
      toast.error('请至少添加一种食物');
      return;
    }

    const record = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      mealType,
      foods: recognizedFoods,
      totalCalories: recognizedFoods.reduce((sum, f) => sum + f.calories, 0),
      totalProtein: recognizedFoods.reduce((sum, f) => sum + f.protein, 0),
      totalCarbs: recognizedFoods.reduce((sum, f) => sum + f.carbs, 0),
      totalFat: recognizedFoods.reduce((sum, f) => sum + f.fat, 0),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    };

    await addDietRecord(record);
    toast.success('饮食记录已保存');
    
    // 重置状态
    setStep('select-meal');
    setCapturedImage(null);
    setRecognizedFoods([]);
    onClose();
  };

  // 关闭弹窗
  const handleClose = () => {
    setStep('select-meal');
    setCapturedImage(null);
    setRecognizedFoods([]);
    setSearchKeyword('');
    setSearchResults([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 'select-meal' && '选择餐次'}
            {step === 'capture' && '拍照识别'}
            {step === 'confirm' && '确认记录'}
          </DialogTitle>
        </DialogHeader>

        {/* 选择餐次 */}
        {step === 'select-meal' && (
          <div className="grid grid-cols-2 gap-3">
            {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((type) => (
              <button
                key={type}
                onClick={() => selectMeal(type)}
                className="p-6 bg-gray-50 rounded-xl text-center hover:bg-emerald-50 hover:text-emerald-600 transition"
              >
                <div className="text-4xl mb-2">{getMealIcon(type)}</div>
                <div className="font-medium">{getMealName(type)}</div>
              </button>
            ))}
          </div>
        )}

        {/* 拍照/上传 */}
        {step === 'capture' && (
          <div className="space-y-4">
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageUpload}
              className="hidden"
            />
            
            {/* 拍照区域 */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square bg-gray-100 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition"
            >
              {isRecognizing ? (
                <>
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="text-gray-500">正在识别食物...</p>
                </>
              ) : (
                <>
                  <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="text-gray-500">点击拍照或选择图片</p>
                  <p className="text-sm text-gray-400 mt-1">AI将自动识别食物并计算热量</p>
                </>
              )}
            </div>

            {/* 手动搜索 */}
            <div className="border-t pt-4">
              <p className="text-sm text-gray-500 mb-2">或者手动搜索</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="输入食物名称..."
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
                      onClick={() => {
                        addFood(food);
                        setStep('confirm');
                      }}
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

            <Button variant="outline" className="w-full" onClick={() => setStep('select-meal')}>
              返回
            </Button>
          </div>
        )}

        {/* 确认记录 */}
        {step === 'confirm' && (
          <div className="space-y-4">
            {/* 餐次信息 */}
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <span className="text-2xl">{getMealIcon(mealType)}</span>
              <div>
                <p className="font-medium">{getMealName(mealType)}</p>
                <p className="text-sm text-gray-500">{new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>

            {/* 识别的图片预览 */}
            {capturedImage && (
              <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                <img src={capturedImage} alt="食物" className="w-full h-full object-cover" />
              </div>
            )}

            {/* 搜索添加 */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="搜索添加更多食物..."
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
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {searchResults.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => addFood(food)}
                    className="w-full p-3 bg-gray-50 rounded-lg text-left hover:bg-emerald-50 transition"
                  >
                    <div className="flex justify-between">
                      <span className="font-medium">{food.name}</span>
                      <span className="text-gray-600">{food.calories} kcal</span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 已选食物 */}
            <div>
              <p className="text-sm text-gray-500 mb-2">已识别食物</p>
              <div className="space-y-2">
                {recognizedFoods.map((food, index) => (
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
            </div>

            {/* 营养统计 */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-500">总热量</span>
                <span className="text-xl font-bold text-emerald-600">
                  {Math.round(recognizedFoods.reduce((sum, f) => sum + f.calories, 0))} kcal
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center text-sm">
                <div>
                  <p className="text-gray-500">蛋白质</p>
                  <p className="font-medium">{Math.round(recognizedFoods.reduce((sum, f) => sum + f.protein, 0))}g</p>
                </div>
                <div>
                  <p className="text-gray-500">碳水</p>
                  <p className="font-medium">{Math.round(recognizedFoods.reduce((sum, f) => sum + f.carbs, 0))}g</p>
                </div>
                <div>
                  <p className="text-gray-500">脂肪</p>
                  <p className="font-medium">{Math.round(recognizedFoods.reduce((sum, f) => sum + f.fat, 0))}g</p>
                </div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setStep('capture')}>
                重新拍照
              </Button>
              <Button 
                className="flex-1 bg-emerald-500 hover:bg-emerald-600" 
                onClick={saveRecord}
                disabled={recognizedFoods.length === 0}
              >
                保存记录
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
