package handler

import (
	"moudingsanguo-server/internal/service"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type BattleHandler struct {
	battleService *service.BattleService
}

func NewBattleHandler(battleService *service.BattleService) *BattleHandler {
	return &BattleHandler{
		battleService: battleService,
	}
}

// GetLevels 获取关卡列表
func (h *BattleHandler) GetLevels(c *gin.Context) {
	levels, err := h.battleService.GetLevels()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取关卡列表失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取关卡列表成功",
		"data":    levels,
	})
}

// GetLevel 获取关卡详情
func (h *BattleHandler) GetLevel(c *gin.Context) {
	levelIDStr := c.Param("id")
	levelID, err := strconv.Atoi(levelIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "关卡ID格式错误",
		})
		return
	}

	level, err := h.battleService.GetLevel(levelID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取关卡详情失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取关卡详情成功",
		"data":    level,
	})
}

// StartBattle 开始战斗
func (h *BattleHandler) StartBattle(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request struct {
		LevelID int `json:"level_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	battleData, err := h.battleService.StartBattle(userID.(uint), request.LevelID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "开始战斗失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "开始战斗成功",
		"data":    battleData,
	})
}

// EndBattle 结束战斗
func (h *BattleHandler) EndBattle(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var battleData map[string]interface{}
	if err := c.ShouldBindJSON(&battleData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	result, err := h.battleService.EndBattle(userID.(uint), battleData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "结束战斗失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "结束战斗成功",
		"data":    result,
	})
}

// GetBattleHistory 获取战斗历史
func (h *BattleHandler) GetBattleHistory(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	history, err := h.battleService.GetBattleHistory(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取战斗历史失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取战斗历史成功",
		"data":    history,
	})
}
