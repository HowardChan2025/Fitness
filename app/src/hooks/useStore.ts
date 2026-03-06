import { useState, useEffect, useCallback } from 'react';
import type { 
  UserProfile, 
  WorkoutRecord, 
  DietRecord, 
  BodyData, 
  Exercise,
  WorkoutPlan,
  TodayOverview 
} from '@/types';
import * as db from '@/lib/db';

// 用户数据Hook
export function useUser() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const data = await db.getUser();
      if (data) setUser(data);
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    await db.updateUser(updated);
    setUser(updated);
  };

  return { user, loading, updateUser, refresh: loadUser };
}

// 今日数据Hook
export function useTodayData() {
  const [overview, setOverview] = useState<TodayOverview>({
    caloriesConsumed: 0,
    caloriesBurned: 0,
    calorieDeficit: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    workoutCompleted: false,
  });
  const [loading, setLoading] = useState(true);

  const loadTodayData = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0];
    
    // 获取今日饮食记录
    const dietRecords = await db.getDietRecordsByDate(today);
    const caloriesConsumed = dietRecords.reduce((sum, r) => sum + r.totalCalories, 0);
    const protein = dietRecords.reduce((sum, r) => sum + r.totalProtein, 0);
    const carbs = dietRecords.reduce((sum, r) => sum + r.totalCarbs, 0);
    const fat = dietRecords.reduce((sum, r) => sum + r.totalFat, 0);
    
    // 获取今日训练记录
    const workoutRecords = await db.getWorkoutRecordsByDate(today);
    const workoutCompleted = workoutRecords.length > 0;
    
    // 计算运动消耗（简化计算：每组约消耗5-10卡路里）
    let caloriesBurned = 0;
    workoutRecords.forEach(record => {
      caloriesBurned += record.sets.length * 8;
    });
    
    // 基础代谢（简化计算）
    const user = await db.getUser();
    if (user) {
      const bmr = user.gender === 'male' 
        ? 88.362 + (13.397 * user.weight) + (4.799 * user.height) - (5.677 * user.age)
        : 447.593 + (9.247 * user.weight) + (3.098 * user.height) - (4.330 * user.age);
      caloriesBurned += Math.round(bmr / 24 * 1.2); // 基础代谢 + 日常活动
    }
    
    setOverview({
      caloriesConsumed,
      caloriesBurned,
      calorieDeficit: caloriesBurned - caloriesConsumed,
      protein,
      carbs,
      fat,
      workoutCompleted,
      workoutProgress: workoutCompleted ? {
        planName: '今日训练',
        completedExercises: workoutRecords.length,
        totalExercises: 6,
      } : undefined,
    });
    
    setLoading(false);
  }, []);

  useEffect(() => {
    loadTodayData();
  }, [loadTodayData]);

  return { overview, loading, refresh: loadTodayData };
}

// 训练记录Hook
export function useWorkoutRecords(date?: string) {
  const [records, setRecords] = useState<WorkoutRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const targetDate = date || new Date().toISOString().split('T')[0];

  const loadRecords = useCallback(async () => {
    const data = await db.getWorkoutRecordsByDate(targetDate);
    setRecords(data);
    setLoading(false);
  }, [targetDate]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const addRecord = async (record: WorkoutRecord) => {
    await db.addWorkoutRecord(record);
    await loadRecords();
  };

  const deleteRecord = async (id: string) => {
    await db.deleteWorkoutRecord(id);
    await loadRecords();
  };

  return { records, loading, addRecord, deleteRecord, refresh: loadRecords };
}

// 饮食记录Hook
export function useDietRecords(date?: string) {
  const [records, setRecords] = useState<DietRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const targetDate = date || new Date().toISOString().split('T')[0];

  const loadRecords = useCallback(async () => {
    const data = await db.getDietRecordsByDate(targetDate);
    setRecords(data);
    setLoading(false);
  }, [targetDate]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const addRecord = async (record: DietRecord) => {
    await db.addDietRecord(record);
    await loadRecords();
  };

  const deleteRecord = async (id: string) => {
    await db.deleteDietRecord(id);
    await loadRecords();
  };

  return { records, loading, addRecord, deleteRecord, refresh: loadRecords };
}

// 身体数据Hook
export function useBodyData() {
  const [records, setRecords] = useState<BodyData[]>([]);
  const [latest, setLatest] = useState<BodyData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const data = await db.getBodyDataHistory();
    setRecords(data);
    setLatest(data[0] || null);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addData = async (data: BodyData) => {
    await db.addBodyData(data);
    await loadData();
  };

  return { records, latest, loading, addData, refresh: loadData };
}

// 动作库Hook
export function useExercises() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    const data = await db.getAllExercises();
    setExercises(data);
    setLoading(false);
  };

  return { exercises, loading, refresh: loadExercises };
}

// 训练计划Hook
export function useWorkoutPlans() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    const data = await db.getAllWorkoutPlans();
    setPlans(data);
    setLoading(false);
  };

  return { plans, loading, refresh: loadPlans };
}
