import { useState, useRef } from 'react';
import { useBodyData } from '@/hooks/useStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { recognizeBodyReport, generateBodyAdvice } from '@/lib/ai';
import { addBodyData } from '@/lib/db';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { BodyMetrics } from '@/lib/ai';

export function DataPage() {
  const { records: bodyRecords, latest, refresh } = useBodyData();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognizedData, setRecognizedData] = useState<BodyMetrics | null>(null);
  const [advice, setAdvice] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 手动输入的表单数据
  const [manualData, setManualData] = useState<Partial<BodyMetrics>>({
    weight: latest?.weight || 70,
    bodyFat: latest?.bodyFat || 18,
    muscle: latest?.muscle || 35,
    bmi: latest?.bmi || 22,
  });

  // 处理图片上传
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsRecognizing(true);
    
    try {
      // 模拟OCR识别
      const data = await recognizeBodyReport('');
      setRecognizedData(data);
      
      // 生成建议
      const prevData = latest ? {
        weight: latest.weight,
        bodyFat: latest.bodyFat,
        muscle: latest.muscle,
        bmi: latest.bmi,
      } : undefined;
      
      const adviceText = generateBodyAdvice(data, prevData);
      setAdvice(adviceText);
      
      toast.success('识别成功！');
    } catch (error) {
      toast.error('识别失败，请手动输入');
    } finally {
      setIsRecognizing(false);
    }
  };

  // 保存识别的数据
  const saveRecognizedData = async () => {
    if (!recognizedData) return;

    const data = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      weight: recognizedData.weight,
      bodyFat: recognizedData.bodyFat,
      muscle: recognizedData.muscle,
      bmi: recognizedData.bmi,
      water: recognizedData.water,
      bone: recognizedData.bone,
      visceralFat: recognizedData.visceralFat,
    };

    await addBodyData(data);
    await refresh();
    
    setIsUploadOpen(false);
    setRecognizedData(null);
    setAdvice('');
    toast.success('体测数据已保存');
  };

  // 保存手动输入的数据
  const saveManualData = async () => {
    const data = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      weight: manualData.weight || 0,
      bodyFat: manualData.bodyFat || 0,
      muscle: manualData.muscle || 0,
      bmi: manualData.bmi || 0,
    };

    await addBodyData(data);
    await refresh();
    
    setIsManualOpen(false);
    toast.success('体测数据已保存');
  };

  // 准备图表数据
  const chartData = [...bodyRecords].reverse().slice(-30).map(r => ({
    date: r.date.slice(5),
    weight: r.weight,
    bodyFat: r.bodyFat,
    muscle: r.muscle,
  }));

  // 计算变化
  const calculateChange = (current: number, previous?: number) => {
    if (!previous) return null;
    const change = current - previous;
    return {
      value: Math.abs(change).toFixed(1),
      isPositive: change > 0,
    };
  };

  const weightChange = latest && bodyRecords[1] 
    ? calculateChange(latest.weight, bodyRecords[1].weight) 
    : null;
  const fatChange = latest && bodyRecords[1] 
    ? calculateChange(latest.bodyFat, bodyRecords[1].bodyFat) 
    : null;
  const muscleChange = latest && bodyRecords[1] 
    ? calculateChange(latest.muscle, bodyRecords[1].muscle) 
    : null;

  return (
    <div className="p-4 space-y-4">
      {/* 头部 */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">身体数据</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsManualOpen(true)}>
            手动录入
          </Button>
          <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600" onClick={() => setIsUploadOpen(true)}>
            上传报告
          </Button>
        </div>
      </div>

      {/* 最新数据 */}
      {latest ? (
        <Card className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">最新数据</h3>
            <span className="text-sm text-gray-400">{latest.date}</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <div className="text-2xl font-bold">{latest.weight.toFixed(1)}</div>
              <div className="text-sm text-gray-500">体重 kg</div>
              {weightChange && (
                <div className={`text-xs mt-1 ${weightChange.isPositive ? 'text-red-500' : 'text-emerald-600'}`}>
                  {weightChange.isPositive ? '↑' : '↓'} {weightChange.value}kg
                </div>
              )}
            </div>
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <div className="text-2xl font-bold">{latest.bodyFat.toFixed(1)}</div>
              <div className="text-sm text-gray-500">体脂 %</div>
              {fatChange && (
                <div className={`text-xs mt-1 ${fatChange.isPositive ? 'text-red-500' : 'text-emerald-600'}`}>
                  {fatChange.isPositive ? '↑' : '↓'} {fatChange.value}%
                </div>
              )}
            </div>
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <div className="text-2xl font-bold">{latest.muscle.toFixed(1)}</div>
              <div className="text-sm text-gray-500">肌肉 kg</div>
              {muscleChange && (
                <div className={`text-xs mt-1 ${muscleChange.isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                  {muscleChange.isPositive ? '↑' : '↓'} {muscleChange.value}kg
                </div>
              )}
            </div>
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <div className="text-2xl font-bold">{latest.bmi.toFixed(1)}</div>
              <div className="text-sm text-gray-500">BMI</div>
              <div className="text-xs text-gray-400 mt-1">
                {latest.bmi < 18.5 ? '偏瘦' : latest.bmi < 24 ? '正常' : latest.bmi < 28 ? '偏胖' : '肥胖'}
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-8 text-center">
          <p className="text-gray-400 mb-4">还没有体测数据</p>
          <Button className="bg-emerald-500 hover:bg-emerald-600" onClick={() => setIsUploadOpen(true)}>
            上传第一份报告
          </Button>
        </Card>
      )}

      {/* 趋势图表 */}
      {chartData.length > 1 && (
        <Card className="p-4">
          <Tabs defaultValue="weight">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="weight">体重</TabsTrigger>
              <TabsTrigger value="bodyFat">体脂</TabsTrigger>
              <TabsTrigger value="muscle">肌肉</TabsTrigger>
            </TabsList>
            
            <TabsContent value="weight" className="mt-4">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="weight" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      dot={{ fill: '#10b981', strokeWidth: 0, r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
            
            <TabsContent value="bodyFat" className="mt-4">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="bodyFat" 
                      stroke="#f59e0b" 
                      strokeWidth={2}
                      dot={{ fill: '#f59e0b', strokeWidth: 0, r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
            
            <TabsContent value="muscle" className="mt-4">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="muscle" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      )}

      {/* AI建议 */}
      {advice && (
        <Card className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold mb-1">训练建议</p>
              <p className="text-sm opacity-90">{advice}</p>
            </div>
          </div>
        </Card>
      )}

      {/* 历史报告 */}
      {bodyRecords.length > 0 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-4">历史报告</h3>
          <div className="space-y-3">
            {bodyRecords.slice(0, 5).map((record) => (
              <div key={record.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">体测报告</p>
                  <p className="text-sm text-gray-500">{record.date}</p>
                </div>
                <div className="text-right text-sm">
                  <p>{record.weight.toFixed(1)}kg</p>
                  <p className="text-gray-400">体脂 {record.bodyFat.toFixed(1)}%</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 上传报告弹窗 */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>上传体测报告</DialogTitle>
          </DialogHeader>
          
          {!recognizedData ? (
            <div className="text-center py-8">
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageUpload}
                className="hidden"
              />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 cursor-pointer hover:bg-gray-200 transition"
              >
                {isRecognizing ? (
                  <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </div>
              <p className="text-gray-500">
                {isRecognizing ? '正在识别...' : '点击拍照或选择图片'}
              </p>
              <p className="text-sm text-gray-400 mt-2">支持 InBody 等体测报告</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl text-center">
                  <div className="text-2xl font-bold">{recognizedData.weight.toFixed(1)}</div>
                  <div className="text-sm text-gray-500">体重 kg</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl text-center">
                  <div className="text-2xl font-bold">{recognizedData.bodyFat.toFixed(1)}</div>
                  <div className="text-sm text-gray-500">体脂 %</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl text-center">
                  <div className="text-2xl font-bold">{recognizedData.muscle.toFixed(1)}</div>
                  <div className="text-sm text-gray-500">肌肉 kg</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl text-center">
                  <div className="text-2xl font-bold">{recognizedData.bmi.toFixed(1)}</div>
                  <div className="text-sm text-gray-500">BMI</div>
                </div>
              </div>
              
              {advice && (
                <div className="p-4 bg-blue-50 rounded-xl">
                  <p className="font-medium text-blue-800 mb-1">AI 分析建议</p>
                  <p className="text-sm text-blue-600">{advice}</p>
                </div>
              )}
              
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setRecognizedData(null)}>
                  重新识别
                </Button>
                <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600" onClick={saveRecognizedData}>
                  确认保存
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 手动录入弹窗 */}
      <Dialog open={isManualOpen} onOpenChange={setIsManualOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>手动录入体测数据</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>体重 (kg)</Label>
              <Input
                type="number"
                step="0.1"
                value={manualData.weight}
                onChange={(e) => setManualData({ ...manualData, weight: parseFloat(e.target.value) })}
              />
            </div>
            <div>
              <Label>体脂率 (%)</Label>
              <Input
                type="number"
                step="0.1"
                value={manualData.bodyFat}
                onChange={(e) => setManualData({ ...manualData, bodyFat: parseFloat(e.target.value) })}
              />
            </div>
            <div>
              <Label>肌肉量 (kg)</Label>
              <Input
                type="number"
                step="0.1"
                value={manualData.muscle}
                onChange={(e) => setManualData({ ...manualData, muscle: parseFloat(e.target.value) })}
              />
            </div>
            <div>
              <Label>BMI</Label>
              <Input
                type="number"
                step="0.1"
                value={manualData.bmi}
                onChange={(e) => setManualData({ ...manualData, bmi: parseFloat(e.target.value) })}
              />
            </div>
            <Button className="w-full bg-emerald-500 hover:bg-emerald-600" onClick={saveManualData}>
              保存
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
