import { useState } from 'react';
import { useUser } from '@/hooks/useStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

export function ProfilePage() {
  const { user, updateUser } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(user);

  const handleSave = async () => {
    if (editData) {
      await updateUser(editData);
      setIsEditing(false);
      toast.success('资料已更新');
    }
  };

  // 计算BMR（基础代谢率）
  const calculateBMR = () => {
    if (!user) return 0;
    if (user.gender === 'male') {
      return 88.362 + (13.397 * user.weight) + (4.799 * user.height) - (5.677 * user.age);
    }
    return 447.593 + (9.247 * user.weight) + (3.098 * user.height) - (4.330 * user.age);
  };

  // 计算TDEE（每日总能量消耗）
  const calculateTDEE = () => {
    return calculateBMR() * 1.375; // 假设中等活动量
  };

  const menuItems = [
    {
      icon: '📊',
      title: '数据统计',
      description: '查看训练和饮食统计',
      action: () => toast.info('功能开发中'),
    },
    {
      icon: '🎯',
      title: '目标设置',
      description: '修改健身和饮食目标',
      action: () => setIsEditing(true),
    },
    {
      icon: '🔔',
      title: '提醒设置',
      description: '训练提醒、饮食记录提醒',
      action: () => toast.info('功能开发中'),
    },
    {
      icon: '🌙',
      title: '深色模式',
      description: '切换深色主题',
      action: () => toast.info('功能开发中'),
      toggle: true,
    },
    {
      icon: '💾',
      title: '数据备份',
      description: '备份和恢复数据',
      action: () => toast.info('功能开发中'),
    },
    {
      icon: '❓',
      title: '帮助与反馈',
      description: '使用指南和问题反馈',
      action: () => toast.info('功能开发中'),
    },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* 头部 */}
      <h1 className="text-xl font-bold">我的</h1>

      {/* 用户信息卡片 */}
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.[0] || '健'}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold">{user?.name || '健身达人'}</h2>
            <p className="text-sm text-gray-500">
              {user?.gender === 'male' ? '男' : '女'} · {user?.age}岁 · {user?.height}cm
            </p>
            <div className="flex gap-2 mt-2">
              <span className="px-2 py-1 bg-emerald-100 text-emerald-600 text-xs rounded-full">
                {user?.goal === 'lose' && '减脂'}
                {user?.goal === 'maintain' && '维持'}
                {user?.goal === 'gain' && '增肌'}
              </span>
            </div>
          </div>
          <button 
            onClick={() => setIsEditing(true)}
            className="p-2 hover:bg-gray-100 rounded-full transition"
          >
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        </div>

        {/* 基础数据 */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t">
          <div className="text-center">
            <p className="text-lg font-bold">{user?.weight}</p>
            <p className="text-xs text-gray-500">当前体重(kg)</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold">{Math.round(calculateBMR())}</p>
            <p className="text-xs text-gray-500">基础代谢</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold">{Math.round(calculateTDEE())}</p>
            <p className="text-xs text-gray-500">每日消耗</p>
          </div>
        </div>
      </Card>

      {/* 目标概览 */}
      <Card className="p-4">
        <h3 className="font-semibold mb-4">每日目标</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">热量目标</span>
            <span className="font-medium">{user?.targetCalories} kcal</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">蛋白质</span>
            <span className="font-medium">{user?.targetProtein}g</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">碳水化合物</span>
            <span className="font-medium">{user?.targetCarbs}g</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">脂肪</span>
            <span className="font-medium">{user?.targetFat}g</span>
          </div>
        </div>
      </Card>

      {/* 功能菜单 */}
      <Card className="p-0 overflow-hidden">
        {menuItems.map((item, index) => (
          <button
            key={index}
            onClick={item.action}
            className={`w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition text-left ${
              index !== menuItems.length - 1 ? 'border-b' : ''
            }`}
          >
            <span className="text-2xl">{item.icon}</span>
            <div className="flex-1">
              <p className="font-medium">{item.title}</p>
              <p className="text-sm text-gray-500">{item.description}</p>
            </div>
            {item.toggle ? (
              <Switch />
            ) : (
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            )}
          </button>
        ))}
      </Card>

      {/* 版本信息 */}
      <p className="text-center text-sm text-gray-400">健身助手 v1.0.0</p>

      {/* 编辑资料弹窗 */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑资料</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>昵称</Label>
              <Input
                value={editData?.name || ''}
                onChange={(e) => setEditData({ ...editData!, name: e.target.value })}
              />
            </div>
            <div>
              <Label>性别</Label>
              <Select
                value={editData?.gender}
                onValueChange={(value: 'male' | 'female') => setEditData({ ...editData!, gender: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">男</SelectItem>
                  <SelectItem value="female">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>年龄</Label>
              <Input
                type="number"
                value={editData?.age || ''}
                onChange={(e) => setEditData({ ...editData!, age: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <Label>身高 (cm)</Label>
              <Input
                type="number"
                value={editData?.height || ''}
                onChange={(e) => setEditData({ ...editData!, height: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <Label>体重 (kg)</Label>
              <Input
                type="number"
                step="0.1"
                value={editData?.weight || ''}
                onChange={(e) => setEditData({ ...editData!, weight: parseFloat(e.target.value) })}
              />
            </div>
            <div>
              <Label>健身目标</Label>
              <Select
                value={editData?.goal}
                onValueChange={(value: 'lose' | 'maintain' | 'gain') => setEditData({ ...editData!, goal: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lose">减脂</SelectItem>
                  <SelectItem value="maintain">维持</SelectItem>
                  <SelectItem value="gain">增肌</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>每日热量目标 (kcal)</Label>
              <Input
                type="number"
                value={editData?.targetCalories || ''}
                onChange={(e) => setEditData({ ...editData!, targetCalories: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <Label>蛋白质目标 (g)</Label>
              <Input
                type="number"
                value={editData?.targetProtein || ''}
                onChange={(e) => setEditData({ ...editData!, targetProtein: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <Label>碳水目标 (g)</Label>
              <Input
                type="number"
                value={editData?.targetCarbs || ''}
                onChange={(e) => setEditData({ ...editData!, targetCarbs: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <Label>脂肪目标 (g)</Label>
              <Input
                type="number"
                value={editData?.targetFat || ''}
                onChange={(e) => setEditData({ ...editData!, targetFat: parseInt(e.target.value) })}
              />
            </div>
            <Button className="w-full bg-emerald-500 hover:bg-emerald-600" onClick={handleSave}>
              保存
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
