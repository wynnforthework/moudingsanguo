package main

import (
	"log"
	"moudingsanguo-server/internal/config"
	"moudingsanguo-server/internal/handler"
	"moudingsanguo-server/internal/middleware"
	"moudingsanguo-server/internal/model"
	"moudingsanguo-server/internal/service"
	"moudingsanguo-server/pkg/database"
	"moudingsanguo-server/pkg/logger"

	"github.com/gin-gonic/gin"
)

func main() {
	// 初始化日志
	logger.Init()

	// 加载配置
	cfg := config.Load()

	// 初始化数据库
	db := database.Init(cfg.Database)
	
	// 自动迁移数据库表
	model.AutoMigrate(db)

	// 初始化Redis
	redis := database.InitRedis(cfg.Redis)

	// 初始化服务
	userService := service.NewUserService(db, redis)
	battleService := service.NewBattleService(db, redis)
	pvpService := service.NewPvpService(db, redis)
	tacticsService := service.NewTacticsService(db, redis)

	// 初始化处理器
	userHandler := handler.NewUserHandler(userService)
	battleHandler := handler.NewBattleHandler(battleService)
	pvpHandler := handler.NewPvpHandler(pvpService)
	tacticsHandler := handler.NewTacticsHandler(tacticsService)

	// 创建Gin引擎
	r := gin.Default()

	// 添加中间件
	r.Use(middleware.CORS())
	r.Use(middleware.Logger())
	r.Use(middleware.Recovery())

	// 设置路由
	setupRoutes(r, userHandler, battleHandler, pvpHandler, tacticsHandler)

	// 启动服务器
	log.Printf("服务器启动在端口 %s", cfg.Server.Port)
	if err := r.Run(":" + cfg.Server.Port); err != nil {
		log.Fatal("服务器启动失败:", err)
	}
}

func setupRoutes(r *gin.Engine, userHandler *handler.UserHandler, battleHandler *handler.BattleHandler, pvpHandler *handler.PvpHandler, tacticsHandler *handler.TacticsHandler) {
	// API版本
	v1 := r.Group("/api/v1")

	// 用户相关路由
	userRoutes := v1.Group("/user")
	{
		userRoutes.POST("/login", userHandler.Login)
		userRoutes.POST("/register", userHandler.Register)
		userRoutes.GET("/profile", middleware.Auth(), userHandler.GetProfile)
		userRoutes.PUT("/profile", middleware.Auth(), userHandler.UpdateProfile)
		userRoutes.GET("/data", middleware.Auth(), userHandler.GetUserData)
		userRoutes.PUT("/data", middleware.Auth(), userHandler.UpdateUserData)
	}

	// 战斗相关路由
	battleRoutes := v1.Group("/battle")
	battleRoutes.Use(middleware.Auth())
	{
		battleRoutes.GET("/levels", battleHandler.GetLevels)
		battleRoutes.GET("/level/:id", battleHandler.GetLevel)
		battleRoutes.POST("/start", battleHandler.StartBattle)
		battleRoutes.POST("/end", battleHandler.EndBattle)
		battleRoutes.GET("/history", battleHandler.GetBattleHistory)
	}

	// PVP相关路由
	pvpRoutes := v1.Group("/pvp")
	pvpRoutes.Use(middleware.Auth())
	{
		pvpRoutes.POST("/room/create", pvpHandler.CreateRoom)
		pvpRoutes.POST("/room/join", pvpHandler.JoinRoom)
		pvpRoutes.GET("/room/:id", pvpHandler.GetRoom)
		pvpRoutes.DELETE("/room/:id", pvpHandler.CloseRoom)
		pvpRoutes.POST("/battle/start", pvpHandler.StartPvpBattle)
		pvpRoutes.POST("/battle/end", pvpHandler.EndPvpBattle)
		pvpRoutes.GET("/history", pvpHandler.GetPvpHistory)
	}

	// 锦囊相关路由
	tacticsRoutes := v1.Group("/tactics")
	tacticsRoutes.Use(middleware.Auth())
	{
		tacticsRoutes.GET("/list", tacticsHandler.GetTacticsList)
		tacticsRoutes.GET("/:id", tacticsHandler.GetTactics)
		tacticsRoutes.POST("/collect", tacticsHandler.CollectTactics)
		tacticsRoutes.GET("/collected", tacticsHandler.GetCollectedTactics)
	}

	// 健康检查
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "ok",
			"message": "谋定三国服务器运行正常",
		})
	})
}
