package logger

import (
	"os"

	"github.com/sirupsen/logrus"
)

// Init 初始化日志
func Init() {
	// 设置日志格式
	logrus.SetFormatter(&logrus.JSONFormatter{
		TimestampFormat: "2006-01-02 15:04:05",
	})

	// 设置日志级别
	logrus.SetLevel(logrus.InfoLevel)

	// 设置输出
	logrus.SetOutput(os.Stdout)
}
