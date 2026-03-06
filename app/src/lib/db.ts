import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { 
  UserProfile, 
  WorkoutRecord, 
  DietRecord, 
  BodyData, 
  AIAdvice,
  Exercise,
  WorkoutPlan 
} from '@/types';

interface FitnessDB extends DBSchema {
  user: {
    key: string;
    value: UserProfile;
  };
  exercises: {
    key: string;
    value: Exercise;
  };
  workoutPlans: {
    key: string;
    value: WorkoutPlan;
  };
  workoutRecords: {
    key: string;
    value: WorkoutRecord;
    indexes: { 'by-date': string };
  };
  dietRecords: {
    key: string;
    value: DietRecord;
    indexes: { 'by-date': string };
  };
  bodyData: {
    key: string;
    value: BodyData;
    indexes: { 'by-date': string };
  };
  aiAdvice: {
    key: string;
    value: AIAdvice;
    indexes: { 'by-date': string };
  };
}

const DB_NAME = 'fitness-assistant';
const DB_VERSION = 1;

let db: IDBPDatabase<FitnessDB> | null = null;

export async function initDB(): Promise<IDBPDatabase<FitnessDB>> {
  if (db) return db;
  
  db = await openDB<FitnessDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // 用户表
      if (!db.objectStoreNames.contains('user')) {
        db.createObjectStore('user', { keyPath: 'id' });
      }
      
      // 动作库
      if (!db.objectStoreNames.contains('exercises')) {
        db.createObjectStore('exercises', { keyPath: 'id' });
      }
      
      // 训练计划
      if (!db.objectStoreNames.contains('workoutPlans')) {
        db.createObjectStore('workoutPlans', { keyPath: 'id' });
      }
      
      // 训练记录
      if (!db.objectStoreNames.contains('workoutRecords')) {
        const store = db.createObjectStore('workoutRecords', { keyPath: 'id' });
        store.createIndex('by-date', 'date');
      }
      
      // 饮食记录
      if (!db.objectStoreNames.contains('dietRecords')) {
        const store = db.createObjectStore('dietRecords', { keyPath: 'id' });
        store.createIndex('by-date', 'date');
      }
      
      // 身体数据
      if (!db.objectStoreNames.contains('bodyData')) {
        const store = db.createObjectStore('bodyData', { keyPath: 'id' });
        store.createIndex('by-date', 'date');
      }
      
      // AI建议
      if (!db.objectStoreNames.contains('aiAdvice')) {
        const store = db.createObjectStore('aiAdvice', { keyPath: 'id' });
        store.createIndex('by-date', 'date');
      }
    },
  });
  
  // 初始化默认数据
  await initDefaultData(db);
  
  return db;
}

async function initDefaultData(db: IDBPDatabase<FitnessDB>) {
  // 检查是否已有用户数据
  const user = await db.get('user', 'default');
  if (!user) {
    // 创建默认用户
    await db.put('user', {
      id: 'default',
      name: '健身达人',
      gender: 'male',
      age: 25,
      height: 175,
      weight: 70,
      goal: 'maintain',
      targetCalories: 2200,
      targetProtein: 140,
      targetCarbs: 250,
      targetFat: 70,
    });
  }
  
  // 检查是否已有动作库
  const exercises = await db.getAll('exercises');
  if (exercises.length === 0) {
    // 初始化默认动作库
    const defaultExercises: Exercise[] = [
      { id: 'ex1', name: '杠铃卧推', category: '胸', muscle: '胸大肌' },
      { id: 'ex2', name: '哑铃飞鸟', category: '胸', muscle: '胸大肌' },
      { id: 'ex3', name: '俯卧撑', category: '胸', muscle: '胸大肌' },
      { id: 'ex4', name: '引体向上', category: '背', muscle: '背阔肌' },
      { id: 'ex5', name: '杠铃划船', category: '背', muscle: '背阔肌' },
      { id: 'ex6', name: '坐姿划船', category: '背', muscle: '背阔肌' },
      { id: 'ex7', name: '深蹲', category: '腿', muscle: '股四头肌' },
      { id: 'ex8', name: '腿举', category: '腿', muscle: '股四头肌' },
      { id: 'ex9', name: '腿弯举', category: '腿', muscle: '腘绳肌' },
      { id: 'ex10', name: '硬拉', category: '腿', muscle: '腘绳肌' },
      { id: 'ex11', name: '坐姿弯举', category: '手臂', muscle: '肱二头肌' },
      { id: 'ex12', name: '锤式弯举', category: '手臂', muscle: '肱二头肌' },
      { id: 'ex13', name: '三头下压', category: '手臂', muscle: '肱三头肌' },
      { id: 'ex14', name: '窄距卧推', category: '手臂', muscle: '肱三头肌' },
      { id: 'ex15', name: '哑铃推举', category: '肩', muscle: '三角肌' },
      { id: 'ex16', name: '侧平举', category: '肩', muscle: '三角肌中束' },
      { id: 'ex17', name: '面拉', category: '肩', muscle: '三角肌后束' },
      { id: 'ex18', name: '卷腹', category: '核心', muscle: '腹直肌' },
      { id: 'ex19', name: '平板支撑', category: '核心', muscle: '核心肌群' },
      { id: 'ex20', name: '俄罗斯转体', category: '核心', muscle: '腹斜肌' },
    ];
    
    for (const exercise of defaultExercises) {
      await db.put('exercises', exercise);
    }
  }
  
  // 初始化默认训练计划
  const plans = await db.getAll('workoutPlans');
  if (plans.length === 0) {
    const defaultPlans: WorkoutPlan[] = [
      { id: 'plan1', name: '胸肌训练日', exercises: ['ex1', 'ex2', 'ex3', 'ex13', 'ex14'] },
      { id: 'plan2', name: '背部训练日', exercises: ['ex4', 'ex5', 'ex6', 'ex11', 'ex12'] },
      { id: 'plan3', name: '腿部训练日', exercises: ['ex7', 'ex8', 'ex9', 'ex10', 'ex18'] },
      { id: 'plan4', name: '肩部训练日', exercises: ['ex15', 'ex16', 'ex17', 'ex18', 'ex19'] },
    ];
    
    for (const plan of defaultPlans) {
      await db.put('workoutPlans', plan);
    }
  }
}

// 用户相关操作
export async function getUser(): Promise<UserProfile | undefined> {
  const db = await initDB();
  return db.get('user', 'default');
}

export async function updateUser(user: UserProfile): Promise<void> {
  const db = await initDB();
  await db.put('user', user);
}

// 训练记录相关操作
export async function addWorkoutRecord(record: WorkoutRecord): Promise<void> {
  const db = await initDB();
  await db.put('workoutRecords', record);
}

export async function getWorkoutRecordsByDate(date: string): Promise<WorkoutRecord[]> {
  const db = await initDB();
  const records = await db.getAllFromIndex('workoutRecords', 'by-date', date);
  return records;
}

export async function getWorkoutRecordsByDateRange(startDate: string, endDate: string): Promise<WorkoutRecord[]> {
  const db = await initDB();
  const records = await db.getAll('workoutRecords');
  return records.filter(r => r.date >= startDate && r.date <= endDate);
}

export async function deleteWorkoutRecord(id: string): Promise<void> {
  const db = await initDB();
  await db.delete('workoutRecords', id);
}

// 饮食记录相关操作
export async function addDietRecord(record: DietRecord): Promise<void> {
  const db = await initDB();
  await db.put('dietRecords', record);
}

export async function getDietRecordsByDate(date: string): Promise<DietRecord[]> {
  const db = await initDB();
  const records = await db.getAllFromIndex('dietRecords', 'by-date', date);
  return records;
}

export async function deleteDietRecord(id: string): Promise<void> {
  const db = await initDB();
  await db.delete('dietRecords', id);
}

// 身体数据相关操作
export async function addBodyData(data: BodyData): Promise<void> {
  const db = await initDB();
  await db.put('bodyData', data);
}

export async function getBodyDataHistory(): Promise<BodyData[]> {
  const db = await initDB();
  const records = await db.getAll('bodyData');
  return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getLatestBodyData(): Promise<BodyData | undefined> {
  const records = await getBodyDataHistory();
  return records[0];
}

// 动作库相关操作
export async function getAllExercises(): Promise<Exercise[]> {
  const db = await initDB();
  return db.getAll('exercises');
}

export async function getExerciseById(id: string): Promise<Exercise | undefined> {
  const db = await initDB();
  return db.get('exercises', id);
}

// 训练计划相关操作
export async function getAllWorkoutPlans(): Promise<WorkoutPlan[]> {
  const db = await initDB();
  return db.getAll('workoutPlans');
}

// AI建议相关操作
export async function addAIAdvice(advice: AIAdvice): Promise<void> {
  const db = await initDB();
  await db.put('aiAdvice', advice);
}

export async function getAIAdviceByDate(date: string): Promise<AIAdvice[]> {
  const db = await initDB();
  const records = await db.getAllFromIndex('aiAdvice', 'by-date', date);
  return records;
}
