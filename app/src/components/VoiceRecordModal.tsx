import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { initSpeechRecognition, parseWorkoutVoiceInput, generateCoachAdvice, speak } from '@/lib/ai';
import { addWorkoutRecord } from '@/lib/db';
import { toast } from 'sonner';
import type { ExerciseSet, WorkoutRecord } from '@/types';
import { useExercises } from '@/hooks/useStore';

interface VoiceRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VoiceRecordModal({ isOpen, onClose }: VoiceRecordModalProps) {
  const { exercises } = useExercises();
  const [isRecording, setIsRecording] = useState(false);
  const [currentExercise, setCurrentExercise] = useState<string>('');
  const [completedSets, setCompletedSets] = useState<ExerciseSet[]>([]);
  const [advice, setAdvice] = useState<string>('');
  const [showExerciseSelect, setShowExerciseSelect] = useState(true);
  const [restTime, setRestTime] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [transcript, setTranscript] = useState('');
  const restTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<{ start: () => void; stop: () => void } | null>(null);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (restTimerRef.current) {
        clearInterval(restTimerRef.current);
      }
    };
  }, []);

  // 重置状态
  useEffect(() => {
    if (isOpen) {
      setCurrentExercise('');
      setCompletedSets([]);
      setAdvice('');
      setShowExerciseSelect(true);
      setIsResting(false);
      setRestTime(0);
      setTranscript('');
    }
  }, [isOpen]);

  // 开始语音记录
  const startVoiceRecord = () => {
    const recognition = initSpeechRecognition(
      (text) => {
        setTranscript(text);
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
    setTranscript('');
  };

  // 停止语音记录
  const stopVoiceRecord = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  // 处理语音结果
  const handleVoiceResult = async (text: string) => {
    const parsed = parseWorkoutVoiceInput(text);
    
    if (!parsed.success) {
      toast.error('未能识别训练内容，请重试');
      return;
    }

    // 如果识别出的动作与当前动作不同，询问是否切换
    if (parsed.exerciseName !== '未知动作' && parsed.exerciseName !== currentExercise) {
      const exercise = exercises.find(e => e.name === parsed.exerciseName);
      if (exercise) {
        // 自动切换到识别的动作
        setCurrentExercise(exercise.name);
        setCompletedSets([]);
      }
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

  // 按类别分组的动作
  const exercisesByCategory = exercises.reduce((acc, exercise) => {
    if (!acc[exercise.category]) {
      acc[exercise.category] = [];
    }
    acc[exercise.category].push(exercise);
    return acc;
  }, {} as Record<string, typeof exercises>);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>语音记录训练</DialogTitle>
        </DialogHeader>

        {showExerciseSelect ? (
          <div className="space-y-4">
            <p className="text-gray-500 text-center">选择一个动作开始训练</p>
            <div className="space-y-4 max-h-96 overflow-y-auto">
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
          </div>
        ) : (
          <div className="space-y-4">
            {/* 当前动作 */}
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500">当前动作</p>
                  <h3 className="text-xl font-bold">{currentExercise}</h3>
                </div>
                <Button variant="outline" size="sm" onClick={() => setShowExerciseSelect(true)}>
                  切换
                </Button>
              </div>
              <p className="text-emerald-600 mt-2">已完成 {completedSets.length} 组</p>
            </div>

            {/* 已完成组 */}
            {completedSets.length > 0 && (
              <div className="space-y-2">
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
              <div className="bg-blue-50 rounded-xl p-4 text-center">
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
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl p-4">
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

            {/* 语音识别结果 */}
            {transcript && (
              <div className="p-3 bg-gray-100 rounded-lg">
                <p className="text-sm text-gray-500">识别结果:</p>
                <p className="text-gray-800">{transcript}</p>
              </div>
            )}

            {/* 语音按钮 */}
            <div className="text-center py-4">
              <button
                onClick={isRecording ? stopVoiceRecord : startVoiceRecord}
                className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-3 transition-all ${
                  isRecording 
                    ? 'bg-red-500 animate-pulse' 
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-200'
                }`}
              >
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>
              <p className="text-gray-500">{isRecording ? '录音中...' : '点击开始录音'}</p>
              <p className="text-xs text-gray-400 mt-1">
                {transcript ? `识别内容：${transcript}` : '识别内容：--'}
              </p>
            </div>

            {/* 完成按钮 */}
            <Button variant="outline" className="w-full" onClick={onClose}>
              完成训练
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
