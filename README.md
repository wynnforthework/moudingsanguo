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
- [x] 创建微信小游戏项目
- [x] 配置基础目录结构
- [x] 集成微信登录
- [x] 实现主界面UI

### 第二阶段：主界面与基础交互 🔄
- [ ] 实现顶部信息区
- [ ] 集成各功能入口
- [ ] 微信好友系统对接

### 第三阶段：关卡与策划配置 📋
- [ ] 设计关卡数据结构
- [ ] 实现战力与属性系统
- [ ] 关卡配置管理

### 第四阶段：锦囊系统 🎯
- [ ] 锦囊数据结构设计
- [ ] 锦囊效果实现
- [ ] 锦囊簿与收集系统

### 第五阶段：PVP与服务器逻辑 ⚔️
- [ ] PVP房间与匹配机制
- [ ] 自动战斗与结算
- [ ] 服务器接口设计

### 第六阶段：其他系统与优化 🔧
- [ ] 粮草系统与消耗逻辑
- [ ] 新手引导与帮助说明
- [ ] 测试与BUG修复

### 第七阶段：数据与数值平衡 ⚖️
- [ ] 数值表与参数调优
- [ ] 战斗公式平衡

### 第八阶段：战斗回放 📺
- [ ] 战斗回放系统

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
