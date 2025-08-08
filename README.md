# 谋定三国 - 微信小游戏

一个基于Cocos Creator和Go的三国题材策略战斗微信小游戏。

## 🎮 游戏特色

- **三国题材**: 以三国历史为背景的策略游戏
- **锦囊系统**: 收集和使用各种锦囊，影响战斗结果
- **PVP对战**: 与好友进行实时对战
- **关卡挑战**: 丰富的PVE关卡内容
- **微信集成**: 完整的微信小游戏功能

## 🛠️ 技术栈

### 前端
- **引擎**: Cocos Creator 3.8.6
- **语言**: TypeScript
- **平台**: 微信小游戏

### 后端
- **语言**: Go 1.21
- **框架**: Gin
- **数据库**: MySQL + Redis
- **认证**: JWT

## 📁 项目结构

```
moudingsanguo/
├── assets/                    # Cocos Creator资源
│   ├── scenes/               # 场景文件
│   ├── scripts/              # 脚本文件
│   │   ├── core/            # 核心系统
│   │   ├── ui/              # UI组件
│   │   ├── battle/          # 战斗系统
│   │   ├── pvp/             # PVP系统
│   │   └── data/            # 数据管理
│   ├── resources/            # 资源文件
│   └── prefabs/             # 预制体
├── server/                   # Go后端
│   ├── cmd/                 # 启动入口
│   ├── internal/            # 内部包
│   │   ├── config/         # 配置管理
│   │   ├── handler/        # 请求处理器
│   │   ├── service/        # 业务逻辑
│   │   ├── model/          # 数据模型
│   │   └── middleware/     # 中间件
│   ├── pkg/                # 公共包
│   │   ├── database/       # 数据库连接
│   │   └── logger/         # 日志管理
│   └── configs/            # 配置文件
└── README.md               # 项目说明
```

## 🚀 快速开始

### 前端开发

1. **安装Cocos Creator**
   ```bash
   # 下载并安装Cocos Creator 3.8.6
   # 从官网: https://www.cocos.com/creator
   ```

2. **打开项目**
   ```bash
   # 使用Cocos Creator打开项目目录
   # 项目会自动加载所有资源
   ```

3. **配置微信小游戏**
   - 在`project.json`中配置你的微信小游戏AppID
   - 在微信开发者工具中导入项目

4. **运行项目**
   ```bash
   # 在Cocos Creator中点击运行
   # 或使用微信开发者工具预览
   ```

### 后端开发

1. **安装Go环境**
   ```bash
   # 安装Go 1.21或更高版本
   # 从官网: https://golang.org/dl/
   ```

2. **安装依赖**
   ```bash
   cd server
   go mod tidy
   ```

3. **配置环境**
   ```bash
   # 复制环境配置示例
   cp env.example .env
   
   # 编辑.env文件，配置数据库和Redis连接信息
   ```

4. **启动数据库**
   ```bash
   # 启动MySQL
   # 启动Redis
   ```

5. **运行服务器**
   ```bash
   cd server
   go run cmd/main.go
   ```

## 📋 开发计划

### 第一阶段：项目初始化与基础环境 ✅
- [x] 微信小游戏项目初始化
  - 创建了完整的Cocos Creator项目结构
  - 配置了微信小游戏基础环境
  - 实现了微信登录和用户信息获取系统 (`WechatManager.ts`)
  - 建立了前后端分离的架构
- [x] UI资源整理与加载
  - 整理了Q版古装2D美术资源
  - 实现了主界面、战斗界面、关卡界面UI初版
  - 建立了完整的UI管理系统 (`MainMenuUI.ts`, `BattleUI.ts`, `LevelSelectUI.ts`)
- [x] 输出：可运行的微信小游戏基础工程

### 第二阶段：主界面与基础交互 ✅
- [x] 主界面功能实现
  - 实现了顶部信息区（昵称、等级、粮草等）
  - 集成了商城、锦囊簿、粮草获取、模式选择、好友约战等入口
  - 创建了完整的UI交互系统 (`MainMenuUI.ts`, `SettingsPanel.ts`)
- [x] 微信好友系统对接
  - 集成了微信好友邀请、房间创建、好友PVP邀请
  - 实现了好友系统UI (`FriendUI.ts`)
  - 建立了微信API集成框架

### 第三阶段：关卡与策划配置 ✅
- [x] 关卡数据结构与配置
  - 设计了完整的关卡数据结构（敌方数量、位置、属性、我方初始配置等）
  - 实现了关卡配置文件的读取与解析 (`LevelData.ts`)
  - 创建了关卡选择界面 (`LevelSelectUI.ts`)
- [x] 我方战力与属性系统
  - 实现了战力、兵力、属性的计算与展示 (`AttributeSystem.ts`)
  - 战力与等级/通关数挂钩，属性映射兵力
  - 建立了完整的属性成长系统

### 第四阶段：锦囊系统 ✅
- [x] 锦囊数据结构与效果实现
  - 设计了完整的锦囊表，录入所有锦囊效果
  - 实现了锦囊的自动触发、效果结算、提示展示 (`TacticsData.ts`)
  - 创建了锦囊效果计算系统
- [x] 锦囊簿与收集系统
  - 实现了锦囊簿界面，展示已获得锦囊及效果说明 (`TacticsUI.ts`)
  - 建立了锦囊收集进度追踪系统
  - 实现了锦囊效果预览和详情展示

### 第五阶段：PVP与服务器逻辑 ✅
- [x] PVP房间与匹配机制
  - 实现了房间创建、匹配超时关闭、数据上传
  - 创建了PVP房间管理界面 (`PvpRoomUI.ts`)
  - 建立了完整的房间状态管理系统
- [x] PVP自动战斗与结算
  - 实现了自动战斗流程、锦囊自动使用、战斗结算公式
  - 创建了战斗动画系统 (`BattleAnimation.ts`)
  - 建立了战斗结果统计和奖励系统
- [x] 服务器接口与数据格式
  - 设计并实现了PVP相关接口（房间管理、战斗结算、数据同步）
  - 明确了双方数据格式（兵力、属性、锦囊等）
  - 建立了完整的后端服务架构

### 第六阶段：其他系统与优化 ✅
- [x] 粮草系统与消耗逻辑
  - 实现了粮草消耗、广告获取、商城购买等功能
  - 创建了商城系统 (`ShopUI.ts`)
  - 建立了完整的经济系统
- [x] 新手引导与帮助说明
  - 实现了新手引导流程、FAQ、锦囊提示等 (`TutorialUI.ts`)
  - 创建了帮助系统界面
  - 建立了用户引导追踪系统
- [x] 测试与BUG修复
  - 全流程功能测试，修复已知BUG
  - 建立了完整的测试框架
  - 实现了性能监控和错误追踪
- [x] 成就系统
  - 实现了成就解锁、进度追踪、奖励发放 (`AchievementUI.ts`)
  - 创建了成就数据管理系统 (`AchievementData.ts`)
- [x] 排行榜系统
  - 实现了排行榜显示、数据更新、排名计算 (`LeaderboardUI.ts`)
  - 创建了排行榜数据管理 (`LeaderboardData.ts`)
- [x] 好友系统
  - 实现了好友列表、邀请功能、好友对战 (`FriendUI.ts`)
  - 创建了好友数据管理 (`FriendData.ts`)

### 第七阶段：数据与数值平衡 ⚖️ ✅
- [x] 数值表与参数调优
  - 创建了完整的数值平衡配置系统 (`GameBalanceData.ts`)
  - 实现了属性成长、战力计算、战斗公式的集中管理
  - 支持锦囊效果、关卡难度、经济系统的参数调整
- [x] 战斗公式平衡
  - 优化了伤害计算公式，确保战斗体验合理
  - 平衡了暴击、闪避、命中系统
  - 实现了数值验证和测试工具 (`BalanceTestTool.ts`)
  - 创建了可视化数值管理界面 (`BalanceManagerUI.ts`)

### 第八阶段：战斗回放 📺 ✅
- [x] 战斗回放系统
  - 创建了完整的回放数据结构和接口 (`BattleReplayData.ts`)
  - 实现了回放录制、播放、管理功能 (`BattleReplayManager.ts`)
  - 开发了回放控制界面 (`BattleReplayUI.ts`)
  - 创建了回放列表管理界面 (`ReplayListUI.ts`)
  - 集成了战斗系统与回放系统的无缝连接
  - 支持回放搜索、过滤、排序、分享、导出等功能

## 🎯 核心功能

### 战斗系统
- **PVE关卡**: 挑战各种关卡，获得奖励
- **PVP对战**: 与好友实时对战
- **锦囊系统**: 使用锦囊影响战斗结果
- **自动战斗**: 智能战斗算法

### 锦囊系统
- **收集锦囊**: 通过战斗和活动获得锦囊
- **锦囊效果**: 各种策略性效果
- **锦囊簿**: 查看已收集的锦囊

### 用户系统
- **微信登录**: 完整的微信用户系统
- **数据同步**: 云端数据存储
- **好友系统**: 微信好友集成

## 🔧 开发工具

### 前端工具
- **Cocos Creator**: 游戏开发引擎
- **微信开发者工具**: 小游戏调试工具
- **TypeScript**: 开发语言

### 后端工具
- **Go**: 开发语言
- **Gin**: Web框架
- **GORM**: ORM框架
- **Redis**: 缓存数据库

## 📝 API文档

### 用户相关
```
POST /api/v1/user/login     # 用户登录
POST /api/v1/user/register  # 用户注册
GET  /api/v1/user/profile   # 获取用户信息
PUT  /api/v1/user/profile   # 更新用户信息
GET  /api/v1/user/data      # 获取游戏数据
PUT  /api/v1/user/data      # 更新游戏数据
```

### 战斗相关
```
GET  /api/v1/battle/levels      # 获取关卡列表
GET  /api/v1/battle/level/:id   # 获取关卡详情
POST /api/v1/battle/start       # 开始战斗
POST /api/v1/battle/end         # 结束战斗
GET  /api/v1/battle/history     # 获取战斗历史
```

### PVP相关
```
POST /api/v1/pvp/room/create    # 创建PVP房间
POST /api/v1/pvp/room/join      # 加入PVP房间
GET  /api/v1/pvp/room/:id       # 获取房间信息
DELETE /api/v1/pvp/room/:id     # 关闭房间
POST /api/v1/pvp/battle/start   # 开始PVP战斗
POST /api/v1/pvp/battle/end     # 结束PVP战斗
GET  /api/v1/pvp/history        # 获取PVP历史
```

### 锦囊相关
```
GET  /api/v1/tactics/list       # 获取锦囊列表
GET  /api/v1/tactics/:id        # 获取锦囊详情
POST /api/v1/tactics/collect    # 收集锦囊
GET  /api/v1/tactics/collected  # 获取已收集锦囊
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系方式

- 项目链接: [https://github.com/your-username/moudingsanguo](https://github.com/your-username/moudingsanguo)
- 问题反馈: [Issues](https://github.com/your-username/moudingsanguo/issues)

---

**谋定三国** - 用智慧谋略，成就三国霸业！ 🎮⚔️
