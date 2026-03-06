import type { Food } from '@/types';

// 语音转训练数据
export interface ParsedWorkoutInput {
  exerciseName: string;
  weight: number;
  reps: number;
  success: boolean;
  rawText: string;
}

// 模拟语音识别 - 解析训练输入
export function parseWorkoutVoiceInput(text: string): ParsedWorkoutInput {
  const rawText = text;
  
  // 提取重量 - 支持"6公斤"、"6kg"、"6千克"
  const weightMatch = text.match(/(\d+(?:\.\d+)?)\s*(公斤|kg|千克)/i);
  const weight = weightMatch ? parseFloat(weightMatch[1]) : 0;
  
  // 提取次数 - 支持"10次"、"做了10个"
  const repsMatch = text.match(/(\d+)\s*(次|个|下)/);
  const reps = repsMatch ? parseInt(repsMatch[1]) : 0;
  
  // 提取动作名称 - 简单的关键词匹配
  const exerciseKeywords: Record<string, string[]> = {
    '杠铃卧推': ['卧推', '杠铃卧推'],
    '哑铃飞鸟': ['飞鸟', '哑铃飞鸟'],
    '俯卧撑': ['俯卧撑', '伏地挺身'],
    '引体向上': ['引体向上', '引体'],
    '杠铃划船': ['划船', '杠铃划船'],
    '坐姿划船': ['坐姿划船'],
    '深蹲': ['深蹲'],
    '腿举': ['腿举'],
    '腿弯举': ['腿弯举'],
    '硬拉': ['硬拉'],
    '坐姿弯举': ['弯举', '坐姿弯举', '哑铃弯举'],
    '锤式弯举': ['锤式弯举'],
    '三头下压': ['三头下压', '三头肌下压'],
    '窄距卧推': ['窄距卧推'],
    '哑铃推举': ['推举', '哑铃推举'],
    '侧平举': ['侧平举'],
    '面拉': ['面拉'],
    '卷腹': ['卷腹'],
    '平板支撑': ['平板支撑'],
    '俄罗斯转体': ['俄罗斯转体'],
  };
  
  let exerciseName = '';
  for (const [name, keywords] of Object.entries(exerciseKeywords)) {
    if (keywords.some(kw => text.includes(kw))) {
      exerciseName = name;
      break;
    }
  }
  
  // 如果没有匹配到，尝试提取动词+名词的组合
  if (!exerciseName) {
    // 简单的提取逻辑
    const actionMatch = text.match(/(做|练|完成|做了)\s*([^\d]+)/);
    if (actionMatch) {
      exerciseName = actionMatch[2].trim().replace(/[了过]/g, '');
    }
  }
  
  return {
    exerciseName: exerciseName || '未知动作',
    weight,
    reps,
    success: !!(exerciseName && weight && reps),
    rawText,
  };
}

// AI教练建议生成
export interface CoachAdvice {
  message: string;
  action: 'rest' | 'next' | 'increase' | 'decrease' | 'finish';
  restTime?: number; // 建议休息时间（秒）
}

export function generateCoachAdvice(
  _exerciseName: string,
  completedSets: number,
  lastWeight: number,
  lastReps: number,
  targetSets: number = 4
): CoachAdvice {
  const messages: Record<string, string[]> = {
    rest: [
      '很好！休息60秒后进行下一组。',
      '不错的完成！休息一下，准备下一组。',
      '保持节奏！休息一会儿继续。',
    ],
    next: [
      '这组完成得很棒！准备下一组。',
      '继续加油！下一组即将开始。',
    ],
    increase: [
      `状态不错！下一组可以尝试增加重量到${lastWeight + 2}公斤。`,
      '感觉轻松吗？试试加重挑战自己！',
    ],
    decrease: [
      '如果感觉吃力，下一组可以适当减重。',
      '保持动作质量，必要时减轻重量。',
    ],
    finish: [
      '恭喜完成这个动作！准备下一个动作吧。',
      '做得很棒！这个动作的所有组都完成了。',
    ],
  };
  
  const randomMessage = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
  
  // 判断建议类型
  if (completedSets >= targetSets) {
    return {
      message: randomMessage(messages.finish),
      action: 'finish',
    };
  }
  
  if (lastReps >= 12) {
    return {
      message: randomMessage(messages.increase),
      action: 'increase',
      restTime: 60,
    };
  }
  
  if (lastReps <= 6) {
    return {
      message: randomMessage(messages.decrease),
      action: 'decrease',
      restTime: 90,
    };
  }
  
  return {
    message: randomMessage(messages.rest),
    action: 'rest',
    restTime: 60,
  };
}

// 食物数据库（模拟）
const foodDatabase: Record<string, Food> = {
  '米饭': { id: 'f1', name: '米饭', calories: 116, protein: 2.6, carbs: 25, fat: 0.3 },
  '鸡胸肉': { id: 'f2', name: '鸡胸肉', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  '鸡蛋': { id: 'f3', name: '鸡蛋', calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  '燕麦': { id: 'f4', name: '燕麦', calories: 389, protein: 16.9, carbs: 66, fat: 6.9 },
  '牛奶': { id: 'f5', name: '牛奶', calories: 54, protein: 3.6, carbs: 4.8, fat: 3.2 },
  '西兰花': { id: 'f6', name: '西兰花', calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
  '三文鱼': { id: 'f7', name: '三文鱼', calories: 208, protein: 20, carbs: 0, fat: 13 },
  '红薯': { id: 'f8', name: '红薯', calories: 86, protein: 1.6, carbs: 20, fat: 0.1 },
  '牛肉': { id: 'f9', name: '牛肉', calories: 250, protein: 26, carbs: 0, fat: 15 },
  '香蕉': { id: 'f10', name: '香蕉', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  '苹果': { id: 'f11', name: '苹果', calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
  '酸奶': { id: 'f12', name: '酸奶', calories: 72, protein: 3.5, carbs: 9, fat: 2.5 },
  '全麦面包': { id: 'f13', name: '全麦面包', calories: 247, protein: 13, carbs: 41, fat: 3.4 },
  '牛油果': { id: 'f14', name: '牛油果', calories: 160, protein: 2, carbs: 9, fat: 15 },
  '坚果': { id: 'f15', name: '坚果', calories: 607, protein: 20, carbs: 21, fat: 54 },
  '沙拉': { id: 'f16', name: '沙拉', calories: 33, protein: 2.9, carbs: 5, fat: 0.5 },
  '意大利面': { id: 'f17', name: '意大利面', calories: 131, protein: 5, carbs: 25, fat: 1.1 },
  '汉堡': { id: 'f18', name: '汉堡', calories: 295, protein: 17, carbs: 24, fat: 14 },
  '披萨': { id: 'f19', name: '披萨', calories: 266, protein: 11, carbs: 33, fat: 10 },
  '寿司': { id: 'f20', name: '寿司', calories: 143, protein: 5, carbs: 28, fat: 1.5 },
};

// 模拟食物图像识别
export async function recognizeFood(_imageData: string): Promise<Food[]> {
  // 模拟API调用延迟
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // 随机返回1-3种食物（实际项目中这里会调用真实的图像识别API）
  const foods = Object.values(foodDatabase);
  const count = Math.floor(Math.random() * 3) + 1;
  const selected: Food[] = [];
  
  for (let i = 0; i < count; i++) {
    const food = foods[Math.floor(Math.random() * foods.length)];
    // 随机调整分量
    const portion = 0.5 + Math.random() * 1;
    selected.push({
      ...food,
      id: `${food.id}_${Date.now()}_${i}`,
      calories: Math.round(food.calories * portion * 100) / 100,
      protein: Math.round(food.protein * portion * 100) / 100,
      carbs: Math.round(food.carbs * portion * 100) / 100,
      fat: Math.round(food.fat * portion * 100) / 100,
    });
  }
  
  return selected;
}

// 搜索食物
export function searchFood(keyword: string): Food[] {
  const results: Food[] = [];
  for (const food of Object.values(foodDatabase)) {
    if (food.name.includes(keyword)) {
      results.push({ ...food, id: `${food.id}_${Date.now()}` });
    }
  }
  return results;
}

// 体测报告OCR（模拟）
export interface BodyMetrics {
  weight: number;
  bodyFat: number;
  muscle: number;
  bmi: number;
  water?: number;
  bone?: number;
  visceralFat?: number;
}

export async function recognizeBodyReport(_imageData: string): Promise<BodyMetrics> {
  // 模拟API调用延迟
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // 返回模拟数据（实际项目中这里会调用真实的OCR API）
  return {
    weight: 70 + Math.random() * 10 - 5,
    bodyFat: 15 + Math.random() * 10,
    muscle: 35 + Math.random() * 5,
    bmi: 22 + Math.random() * 4 - 2,
    water: 55 + Math.random() * 5,
    bone: 3 + Math.random() * 0.5,
    visceralFat: 5 + Math.floor(Math.random() * 5),
  };
}

// 生成身体数据分析建议
export function generateBodyAdvice(
  current: BodyMetrics,
  previous?: BodyMetrics
): string {
  const advices: string[] = [];
  
  if (previous) {
    const weightChange = current.weight - previous.weight;
    const fatChange = current.bodyFat - previous.bodyFat;
    const muscleChange = current.muscle - previous.muscle;
    
    if (weightChange < -0.5) {
      advices.push(`过去一周体重下降了${Math.abs(weightChange).toFixed(1)}kg，减脂效果不错！`);
    } else if (weightChange > 0.5) {
      advices.push(`体重有所上升，注意控制饮食热量。`);
    }
    
    if (fatChange < -0.3) {
      advices.push(`体脂率下降了${Math.abs(fatChange).toFixed(1)}%，继续保持！`);
    }
    
    if (muscleChange > 0.2) {
      advices.push(`肌肉量增加了${muscleChange.toFixed(1)}kg，训练效果很好！`);
    }
  }
  
  // 根据当前状态给出建议
  if (current.bodyFat > 20) {
    advices.push('建议增加有氧运动频率，帮助降低体脂率。');
  }
  
  if (current.muscle < 35) {
    advices.push('可以适当增加力量训练强度，促进肌肉生长。');
  }
  
  if (current.visceralFat && current.visceralFat > 8) {
    advices.push('内脏脂肪偏高，建议控制饮食并增加运动量。');
  }
  
  return advices.join('') || '身体数据保持良好，请继续保持当前的训练和饮食计划！';
}

// Web Speech API 类型定义
interface SpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionInterface {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  start(): void;
  stop(): void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInterface;
    webkitSpeechRecognition: new () => SpeechRecognitionInterface;
  }
}

// Web Speech API 语音识别
export function initSpeechRecognition(
  onResult: (text: string) => void,
  onError?: (error: string) => void
): { start: () => void; stop: () => void } {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    onError?.('您的浏览器不支持语音识别功能');
    return { start: () => {}, stop: () => {} };
  }
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = 'zh-CN';
  recognition.continuous = false;
  recognition.interimResults = false;
  
  recognition.onresult = (event: SpeechRecognitionEvent) => {
    const transcript = event.results[0][0].transcript;
    onResult(transcript);
  };
  
  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
    onError?.(event.error);
  };
  
  return {
    start: () => recognition.start(),
    stop: () => recognition.stop(),
  };
}

// 语音合成
export function speak(text: string): void {
  if (!('speechSynthesis' in window)) return;
  
  // 取消之前的语音
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = 1;
  utterance.pitch = 1;
  
  window.speechSynthesis.speak(utterance);
}
