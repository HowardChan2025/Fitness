# 健身助手Web应用 - 快速启动指南

## 🚀 快速开始

### 1. 安装依赖
```bash
cd app
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
```
应用将在 http://localhost:5173/ 启动

### 3. 构建生产版本
```bash
npm run build
```
输出到 `dist/` 文件夹

## 📱 核心功能速览

### 首页 - 今日概览
- 热量缺口环形图
- 训练进度卡片
- 饮食摄入统计
- 快速记录按钮

### 训练页 - 语音记录训练
- 选择训练动作
- 长按语音按钮说话
- AI自动识别（如"用6公斤做了10次"）
- 获取AI教练建议
- 自动休息计时（可跳过）

### 饮食页 - 记录进食
- 选择餐次（早/午/晚/加餐）
- 拍照识别食物
- 手动搜索添加
- 营养成分自动计算
- 饮食历史查看

### 数据页 - 身体数据管理
- 手动录入体测数据
- 上传体测报告（模拟识别）
- 体重/体脂/肌肉趋势图
- AI分析建议
- 历史报告对比

### 我的页 - 用户资料
- 编辑个人信息
- 查看基础代谢率
- 设置每日目标
- 功能菜单导航

## 🎯 主要功能演示

### 语音记录训练（必试）
1. 点击"训练"Tab
2. 选择一个动作（如"坐姿弯举"）
3. 长按红色麦克风按钮
4. 说出："用6公斤做了12次"
5. 系统自动识别并记录
6. AI给出建议并倒计时休息

### 拍照记录饮食（必试）
1. 点击"饮食"Tab
2. 点击"记录饮食"按钮
3. 选择餐次
4. 拍照或选择图片
5. AI识别食物（模拟）
6. 确认并保存

### 查看数据分析（必试）
1. 点击"数据"Tab
2. 手动录入或上传体测数据
3. 查看最新数据卡片
4. 切换不同指标查看趋势图

## 🔧 可用命令

```bash
# 开发模式（热更新）
npm run dev

# 类型检查
npm run lint

# 构建生产版本
npm run build

# 预览生产版本
npm run preview

# ESLint检查
npm run lint
```

## 📊 默认数据

### 默认用户
- 名称：健身达人
- 性别：男
- 年龄：25岁
- 身高：175cm
- 体重：70kg
- 健身目标：维持

### 默认日目标
- 热量：2200 kcal
- 蛋白质：140g
- 碳水：250g
- 脂肪：70g

## 🌐 浏览器要求

### 支持Web Speech API的浏览器（语音功能需要）
- ✅ Google Chrome/Edge
- ✅ 部分Firefox版本
- ⚠️ Safari（需要特殊权限）

### 所有现代浏览器（基础功能）
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📁 项目文件结构

```
app/
├── public/              # 静态资源
├── src/
│   ├── App.tsx          # 主应用
│   ├── App.css          # 全局样式
│   ├── main.tsx         # 入口
│   ├── components/      # React组件
│   ├── pages/           # 页面组件
│   ├── hooks/           # 自定义Hooks
│   ├── lib/             # 工具库
│   ├── types/           # TypeScript类型
│   └── styles/          # 样式文件
├── dist/                # 编译输出
├── tsconfig.json        # TypeScript配置
├── vite.config.ts       # Vite配置
├── tailwind.config.js   # Tailwind配置
├── postcss.config.js    # PostCSS配置
└── package.json         # 依赖管理
```

## 🔐 数据存储

所有数据使用**IndexedDB**本地存储（浏览器内置数据库）：
- 用户资料
- 训练记录
- 饮食记录
- 身体数据
- 训练计划
- 动作库

**数据不上传到任何服务器，完全本地化**

## 🐛 常见问题

### Q: 语音识别不工作？
A: 确保使用Chrome/Edge浏览器，并允许麦克风权限。刷新页面后重试。

### Q: 数据在哪里存储？
A: 数据存储在浏览器的IndexedDB中，清除浏览器缓存会删除数据。

### Q: 可以在手机上使用吗？
A: 可以！使用`npm run dev -- --host`暴露局域网地址，或部署到服务器。

### Q: 如何导出数据？
A: 目前数据存储在本地。后续可添加导出功能。

## 💡 使用技巧

1. **快速开始训练**: 首页点击"语音记训练"快速按钮
2. **快速记录饮食**: 首页点击"拍照记饮食"快速按钮
3. **查看建议**: 数据页面会根据体测变化自动生成AI建议
4. **调整目标**: 在"我的"页面编辑饮食目标
5. **查看历史**: 每个页面都有历史记录查看

## 🎨 UI特色

- 响应式设计，适配手机屏幕
- 深绿色主题，专业且舒适
- 流畅的动画过渡
- 清晰的数据可视化
- 直观的导航结构

## 📞 技术支持

### 依赖版本
- React: 19.2
- TypeScript: 5.9
- Vite: 7.2
- Tailwind CSS: 3.4
- Radix UI: 最新版

### 常用库
- react-hook-form - 表单管理
- zod - 数据验证
- recharts - 图表显示
- sonner - 通知提示
- idb - IndexedDB简化库

## 🚀 部署建议

### 快速部署到Vercel
```bash
npm install -g vercel
vercel
```

### 部署到GitHub Pages
```bash
npm run build
# 然后将dist文件夹推送到GitHub Pages
```

### Docker部署
```dockerfile
FROM node:18
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
CMD ["npm", "run", "preview"]
```

---

**版本**: v1.0.0
**最后更新**: 2026年2月27日
**开源协议**: MIT
