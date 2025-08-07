package database

import (
	"context"
	"fmt"
	"log"
	"moudingsanguo-server/internal/config"

	"github.com/go-redis/redis/v8"
)

var RedisClient *redis.Client

// InitRedis 初始化Redis连接
func InitRedis(cfg config.RedisConfig) *redis.Client {
	client := redis.NewClient(&redis.Options{
		Addr:     fmt.Sprintf("%s:%s", cfg.Host, cfg.Port),
		Password: cfg.Password,
		DB:       cfg.DB,
	})

	// 测试连接
	ctx := context.Background()
	_, err := client.Ping(ctx).Result()
	if err != nil {
		log.Fatal("Redis连接失败:", err)
	}

	RedisClient = client
	log.Println("Redis连接成功")
	return client
}

// GetRedis 获取Redis客户端
func GetRedis() *redis.Client {
	return RedisClient
}
