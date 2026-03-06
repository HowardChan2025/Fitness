import { useState, useEffect } from 'react';
import { initDB } from '@/lib/db';
import { HomePage } from '@/pages/HomePage';
import { WorkoutPage } from '@/pages/WorkoutPage';
import { DietPage } from '@/pages/DietPage';
import { DataPage } from '@/pages/DataPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { VoiceRecordModal } from '@/components/VoiceRecordModal';
import { CameraModal } from '@/components/CameraModal';
import { Toaster } from '@/components/ui/sonner';

type Tab = 'home' | 'workout' | 'diet' | 'data' | 'profile';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 初始化数据库
    initDB().then(() => {
      setIsLoading(false);
    });
  }, []);

  const handleQuickRecord = (type: 'voice' | 'camera') => {
    if (type === 'voice') {
      setIsVoiceModalOpen(true);
    } else {
      setIsCameraModalOpen(true);
    }
  };

  const handleNavigate = (tab: Tab) => {
    setActiveTab(tab);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 主内容区域 */}
      <main className="max-w-md mx-auto">
        {activeTab === 'home' && (
          <HomePage 
            onQuickRecord={handleQuickRecord}
            onNavigate={handleNavigate}
          />
        )}
        {activeTab === 'workout' && <WorkoutPage />}
        {activeTab === 'diet' && <DietPage />}
        {activeTab === 'data' && <DataPage />}
        {activeTab === 'profile' && <ProfilePage />}
      </main>

      {/* 底部导航栏 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
        <div className="max-w-md mx-auto flex justify-around items-center h-16 pb-safe">
          <NavItem 
            icon="home" 
            label="首页" 
            isActive={activeTab === 'home'} 
            onClick={() => setActiveTab('home')} 
          />
          <NavItem 
            icon="workout" 
            label="训练" 
            isActive={activeTab === 'workout'} 
            onClick={() => setActiveTab('workout')} 
          />
          <NavItem 
            icon="diet" 
            label="饮食" 
            isActive={activeTab === 'diet'} 
            onClick={() => setActiveTab('diet')} 
          />
          <NavItem 
            icon="data" 
            label="数据" 
            isActive={activeTab === 'data'} 
            onClick={() => setActiveTab('data')} 
          />
          <NavItem 
            icon="profile" 
            label="我的" 
            isActive={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')} 
          />
        </div>
      </nav>

      {/* 语音记录弹窗 */}
      <VoiceRecordModal 
        isOpen={isVoiceModalOpen} 
        onClose={() => setIsVoiceModalOpen(false)} 
      />

      {/* 拍照记录弹窗 */}
      <CameraModal 
        isOpen={isCameraModalOpen} 
        onClose={() => setIsCameraModalOpen(false)} 
      />

      <Toaster position="top-center" />
    </div>
  );
}

interface NavItemProps {
  icon: string;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

function NavItem({ icon, label, isActive, onClick }: NavItemProps) {
  const icons: Record<string, React.ReactNode> = {
    home: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
    workout: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    diet: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    data: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    profile: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  };

  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-3 py-2 transition-colors ${
        isActive ? 'text-emerald-600' : 'text-gray-400'
      }`}
    >
      {icons[icon]}
      <span className="text-xs">{label}</span>
    </button>
  );
}

export default App;
