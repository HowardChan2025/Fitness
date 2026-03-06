import { useState, useRef } from 'react';
import { useWorkoutRecords, useExercises } from '@/hooks/useStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { initSpeechRecognition, parseWorkoutVoiceInput, generateCoachAdvice, speak } from '@/lib/ai';
import { addWorkoutRecord } from '@/lib/db';
import { toast } from 'sonner';
import type { ExerciseSet, WorkoutRecord } from '@/types';

export function WorkoutPage() {
  const { records, refresh } = useWorkoutRecords();
  const { exercises } = useExercises();
  const [isRecording, setIsRecording] = useState(false);
  const [currentExercise, setCurrentExercise] = useState<string>('');
  const [completedSets, setCompletedSets] = useState<ExerciseSet[]>([]);
  const [advice, setAdvice] = useState<string>('');
  const [asrRawText, setAsrRawText] = useState<string>('');
  const [showExerciseSelect, setShowExerciseSelect] = useState(false);
  const [restTime, setRestTime] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const restTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<{ start: () => void; stop: () => void } | null>(null);

  // 开始语音记录
  const startVoiceRecord = () => {
    if (!currentExercise) {
      setShowExerciseSelect(true);
      return;
    }

    const recognition = initSpeechRecognition(
      (text) => {
        setAsrRawText(text || '');
        handleVoiceResult(text);
        setIsRecording(false);
      },
      (error) => {
        toast.error('语音识别失败: ' + error);
        setIsRecording(false);
      }
    );

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  // 停止语音记录
  const stopVoiceRecord = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  // 处理语音结果
  const handleVoiceResult = async (text: string) => {
    setAsrRawText(text || '');
    const parsed = parseWorkoutVoiceInput(text);
    
    if (!parsed.success) {
      toast.error('未能识别训练内容，请重试');
      return;
    }

    // 添加新组
    const newSet: ExerciseSet = {
      id: Date.now().toString(),
      setNumber: completedSets.length + 1,
      weight: parsed.weight,
      reps: parsed.reps,
      completed: true,
      restTime: 60,
    };

    const updatedSets = [...completedSets, newSet];
    setCompletedSets(updatedSets);

    // 生成AI建议
    const coachAdvice = generateCoachAdvice(
      currentExercise,
      updatedSets.length,
      parsed.weight,
      parsed.reps,
      4
    );

    setAdvice(coachAdvice.message);
    speak(coachAdvice.message);

    // 开始休息计时
    if (coachAdvice.restTime) {
      startRestTimer(coachAdvice.restTime);
    }

    // 保存到数据库
    const exercise = exercises.find(e => e.name === currentExercise);
    if (exercise) {
      const record: WorkoutRecord = {
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        category: exercise.category,
        sets: updatedSets,
      };
      await addWorkoutRecord(record);
      refresh();
    }

    toast.success(`记录成功: ${parsed.weight}kg × ${parsed.reps}次`);
  };

  // 开始休息计时
  const startRestTimer = (seconds: number) => {
    setRestTime(seconds);
    setIsResting(true);
    
    if (restTimerRef.current) {
      clearInterval(restTimerRef.current);
    }

    restTimerRef.current = setInterval(() => {
      setRestTime((prev) => {
        if (prev <= 1) {
          clearInterval(restTimerRef.current!);
          setIsResting(false);
          speak('休息结束，准备下一组');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 跳过休息
  const skipRest = () => {
    if (restTimerRef.current) {
      clearInterval(restTimerRef.current);
    }
    setIsResting(false);
    setRestTime(0);
  };

  // 选择动作
  const selectExercise = (exerciseName: string) => {
    setCurrentExercise(exerciseName);
    setCompletedSets([]);
    setAdvice('');
    setShowExerciseSelect(false);
  };

  // 结束当前动作
  const finishExercise = () => {
    setCurrentExercise('');
    setCompletedSets([]);
    setAdvice('');
    toast.success('动作完成！');
  };

  // 按类别分组的动作
  const exercisesByCategory = exercises.reduce((acc, exercise) => {
    if (!acc[exercise.category]) {
      acc[exercise.category] = [];
    }
    acc[exercise.category].push(exercise);
    return acc;
  }, {} as Record<string, typeof exercises>);

  return (
    <div className="p-4 space-y-4">
      {/* 头部 */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold">训练记录</h1>
      </div>

      {/* 当前动作卡片 */}
      {currentExercise ? (
        <Card className="p-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-gray-500">当前动作</p>
              <h2 className="text-xl font-bold">{currentExercise}</h2>
              <p className="text-emerald-600 mt-1">已完成 {completedSets.length} 组</p>
            </div>
            <Button variant="outline" size="sm" onClick={finishExercise}>
              结束
            </Button>
          </div>

          {/* 已完成组 */}
          {completedSets.length > 0 && (
            <div className="space-y-2 mb-4">
              <p className="text-sm text-gray-500">已完成组</p>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {completedSets.map((set) => (
                  <div key={set.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">第 {set.setNumber} 组</span>
                    <span className="text-gray-600">{set.weight}kg × {set.reps}次</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 休息计时器 */}
          {isResting && (
            <div className="bg-blue-50 rounded-xl p-4 mb-4 text-center">
              <p className="text-sm text-blue-600 mb-1">休息中</p>
              <p className="text-3xl font-bold text-blue-600">
                {Math.floor(restTime / 60)}:{String(restTime % 60).padStart(2, '0')}
              </p>
              <Button variant="ghost" size="sm" className="mt-2" onClick={skipRest}>
                跳过休息
              </Button>
            </div>
          )}

          {/* AI建议 */}
          {advice && (
            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl p-4 mb-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold mb-1">教练建议</p>
                  <p className="text-sm opacity-90">{advice}</p>
                </div>
              </div>
            </div>
          )}

          {/* 语音按钮 */}
          <div className="text-center mt-6">
            <button
              onClick={isRecording ? stopVoiceRecord : startVoiceRecord}
              className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-3 transition-all ${
                isRecording 
                  ? 'bg-red-500 animate-pulse' 
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500'
              }`}
            >
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
            <p className="text-gray-500 text-sm">{isRecording ? '录音中...' : '按住说话'}</p>
            <p className="text-xs text-gray-400 mt-1">
              {asrRawText ? `识别内容：${asrRawText}` : '识别内容：--'}
            </p>
          </div>
        </Card>
      ) : (
        /* 选择动作 */
        <Card className="p-4">
          <p className="text-gray-500 text-center mb-4">选择一个动作开始训练</p>
          <Button 
            className="w-full bg-emerald-500 hover:bg-emerald-600"
            onClick={() => setShowExerciseSelect(true)}
          >
            选择动作
          </Button>
        </Card>
      )}

      {/* 今日训练记录 */}
      <Card className="p-4">
        <h3 className="font-semibold mb-3">今日训练</h3>
        {records.length > 0 ? (
          <div className="space-y-2">
            {records.map((record) => (
              <div key={record.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{record.exerciseName}</p>
                  <p className="text-sm text-gray-500">{record.sets.length} 组</p>
                </div>
                <span className="text-emerald-600 text-sm">
                  {record.sets.reduce((sum, s) => sum + s.weight * s.reps, 0)} kg·次
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-center py-4">今天还没有训练记录</p>
        )}
      </Card>

      {/* 动作选择弹窗 */}
      <Dialog open={showExerciseSelect} onOpenChange={setShowExerciseSelect}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>选择动作</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {Object.entries(exercisesByCategory).map(([category, exs]) => (
              <div key={category}>
                <h4 className="text-sm font-medium text-gray-500 mb-2">{category}</h4>
                <div className="grid grid-cols-2 gap-2">
                  {exs.map((exercise) => (
                    <button
                      key={exercise.id}
                      onClick={() => selectExercise(exercise.name)}
                      className="p-3 bg-gray-50 rounded-lg text-left hover:bg-emerald-50 hover:text-emerald-600 transition"
                    >
                      {exercise.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
