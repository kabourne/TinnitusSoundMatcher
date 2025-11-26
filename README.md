# 耳鸣声音匹配器 (Tinnitus Sound Matcher)

专业的耳鸣评估工具，用于匹配耳鸣的频率、响度和特性，生成标准化的医疗报告。

## 项目简介

耳鸣声音匹配器是一个基于 Web 的医疗辅助工具，帮助用户通过系统化的流程评估和记录耳鸣特征。工具提供完整的 6 步骤评估流程，包括耳机检测、听阈校准、声音匹配、最小掩蔽级测试和残余抑制测试。

## 功能特性

### 6 步骤评估流程

1. **耳机佩戴检测** - 确保用户正确佩戴立体声耳机
2. **听阈校准** - 建立个人听阈基准（1kHz 参考频率）
3. **声音匹配** - 匹配耳鸣的频率、响度和声音特征
   - 纯音/哨声匹配（支持多种波形和颤音）
   - 噪声/杂音匹配（支持白噪声、粉红噪声、棕噪声和滤波器）
   - 幅度调制（AM）和效果器（失真、混响）
4. **最小掩蔽级 (MML) 测试** - 确定能完全掩蔽耳鸣的最小音量
5. **残余抑制 (RI) 测试** - 评估掩蔽后耳鸣的暂时性抑制
6. **报告生成** - 生成双语 PDF 报告

### 核心功能

- **精确的音频控制** - 基于 Tone.js 的专业音频引擎
- **实时音频反馈** - 实时调整参数并听到效果
- **安全音量控制** - 基于校准的相对响度（dB SL）和音量警告
- **频率特定校准** - 支持在不同频率下重新校准听阈
- **预设声音库** - 常见耳鸣声音的快速预设
- **双语支持** - 中文界面和双语 PDF 报告

## 技术栈

- **前端框架**: React 19.2.0 + TypeScript
- **构建工具**: Vite 7.2.4
- **状态管理**: Zustand 5.0.8
- **音频引擎**: Tone.js 15.1.22
- **路由**: React Router DOM 7.9.6
- **样式**: Tailwind CSS 4.1.17
- **PDF 生成**: @react-pdf/renderer 4.3.1
- **图标**: Lucide React 0.554.0

## 安装和运行

### 前置要求

- Node.js 18+ 
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录

### 预览生产构建

```bash
npm run preview
```

### 代码检查

```bash
npm run lint
```

## 项目结构

```
src/
├── audio/              # 音频引擎
│   └── AudioManager.ts # 单例音频管理器
├── components/         # 可复用组件
│   └── ReportDocument.tsx # PDF 报告组件
├── data/              # 数据文件
│   └── tinnitusPresets.ts # 耳鸣预设
├── lib/               # 工具函数
│   └── utils.ts       # 通用工具
├── pages/             # 页面组件
│   ├── LandingPage.tsx      # 首页
│   ├── HeadphoneCheck.tsx   # 耳机检测
│   ├── Calibration.tsx      # 听阈校准
│   ├── MatchPage.tsx        # 声音匹配
│   ├── MMLPage.tsx          # MML 测试
│   ├── RIPage.tsx           # RI 测试
│   └── ReportPage.tsx       # 报告页面
├── store/             # 状态管理
│   └── useAudioStore.ts     # 音频状态 store
├── Router.tsx         # 路由配置
├── App.tsx            # 应用入口（已移除，使用 Router.tsx）
└── main.tsx           # 应用启动
```

## 使用说明

### 开始评估

1. 确保已佩戴立体声耳机
2. 在安静环境中使用
3. 关闭其他音频播放软件
4. 点击"开始评估"按钮

### 评估流程

1. **耳机检测**: 系统会播放左右声道测试音，请准确选择听到声音的一侧
2. **听阈校准**: 调整滑块找到刚能听到的声音，这将成为后续测试的基准
3. **声音匹配**: 
   - 选择声音类型（纯音或噪声）
   - 调整频率、音量和其他参数以匹配您的耳鸣
   - 可以使用预设快速开始
4. **MML 测试**: 增加音量直到外部声音完全盖住耳鸣
5. **RI 测试**: 聆听掩蔽声音 60 秒后评估耳鸣状态
6. **查看报告**: 下载 PDF 报告供医疗参考

### 安全提示

- 工具会在音量过高时显示警告
- 建议定期休息，避免长时间暴露在高音量下
- 高频配合高音量可能引起不适，请谨慎使用

## 医疗免责声明

**重要提示**: 本工具仅供辅助记录和参考，不能替代专业医生的临床诊断。耳鸣评估应由专业听力师或耳鼻喉科医生进行。本工具生成的数据仅供参考，不应作为医疗诊断或治疗依据。

## 开发说明

### 音频架构

音频引擎采用单例模式，音频节点连接顺序：
```
Sources → Individual Gains → Mixer → Modulation → Effects → Panner → Master → Limiter → Destination
```

### 状态管理

使用 Zustand 管理全局音频状态，包括：
- 音频初始化状态
- 播放状态
- 所有音频参数（频率、音量、滤波器等）
- 校准数据
- 临床测试结果

### 类型定义

主要类型定义在 `AudioManager.ts` 和 `useAudioStore.ts` 中：
- `OscillatorType`: 'sine' | 'square' | 'sawtooth' | 'triangle'
- `NoiseType`: 'white' | 'pink' | 'brown'
- `FilterType`: 'lowpass' | 'highpass' | 'bandpass'
- `RIResult`: 'disappeared' | 'partial' | 'unchanged' | 'worsened'

## 贡献

欢迎提交 Issue 和 Pull Request。

## 许可证

本项目仅供医疗辅助使用，请遵循相关医疗法规。

## 更新日志

### 最新更新

- 修复了耳机检测测试逻辑 bug
- 完善了音频资源清理
- 优化了 useEffect 依赖处理
- 添加了 PDF 双语支持
- 改进了安全警告系统
- 添加了错误处理和用户反馈
- 完善了代码文档
