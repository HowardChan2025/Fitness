// 用户基础信息
export interface UserProfile {
  id: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  height: number; // cm
  weight: number; // kg
  goal: 'lose' | 'maintain' | 'gain';
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
}

// 训练动作
export interface Exercise {
  id: string;
  name: string;
  category: string; // 胸、背、腿、肩、手臂、核心
  muscle: string;
}

// 训练组
export interface ExerciseSet {
  id: string;
  setNumber: number;
  weight: number; // kg
  reps: number;
  completed: boolean;
  restTime: number; // 秒
}

// 训练记录
export interface WorkoutRecord {
  id: string;
  date: string;
  exerciseId: string;
  exerciseName: string;
  category: string;
  sets: ExerciseSet[];
  notes?: string;
}

// 训练计划
export interface WorkoutPlan {
  id: string;
  name: string;
  exercises: string[]; // exercise IDs
}

// 食物
export interface Food {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  image?: string;
}

// 饮食记录
export interface DietRecord {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foods: Food[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  time: string;
}

// 体测数据
export interface BodyData {
  id: string;
  date: string;
  weight: number;
  bodyFat: number;
  muscle: number;
  bmi: number;
  water?: number;
  bone?: number;
  visceralFat?: number;
  reportImage?: string;
}

// AI建议
export interface AIAdvice {
  id: string;
  date: string;
  type: 'workout' | 'diet' | 'body';
  content: string;
  title: string;
}

// 今日概览
export interface TodayOverview {
  caloriesConsumed: number;
  caloriesBurned: number;
  calorieDeficit: number;
  protein: number;
  carbs: number;
  fat: number;
  workoutCompleted: boolean;
  workoutProgress?: {
    planName: string;
    completedExercises: number;
    totalExercises: number;
  };
}
