package handler

import (
	"moudingsanguo-server/internal/service"
	"net/http"

	"github.com/gin-gonic/gin"
)

type TacticsHandler struct {
	tacticsService *service.TacticsService
}

func NewTacticsHandler(tacticsService *service.TacticsService) *TacticsHandler {
	return &TacticsHandler{
		tacticsService: tacticsService,
	}
}

// GetTacticsList 获取锦囊列表
func (h *TacticsHandler) GetTacticsList(c *gin.Context) {
	tacticsList, err := h.tacticsService.GetTacticsList()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取锦囊列表失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取锦囊列表成功",
		"data":    tacticsList,
	})
}

// GetTactics 获取锦囊详情
func (h *TacticsHandler) GetTactics(c *gin.Context) {
	tacticsID := c.Param("id")

	tactics, err := h.tacticsService.GetTactics(tacticsID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取锦囊详情失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取锦囊详情成功",
		"data":    tactics,
	})
}

// CollectTactics 收集锦囊
func (h *TacticsHandler) CollectTactics(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request struct {
		TacticsID string `json:"tactics_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	err := h.tacticsService.CollectTactics(userID.(uint), request.TacticsID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "收集锦囊失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "收集锦囊成功",
		"data": map[string]interface{}{
			"tactics_id": request.TacticsID,
		},
	})
}

// GetCollectedTactics 获取已收集锦囊
func (h *TacticsHandler) GetCollectedTactics(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	collectedTactics, err := h.tacticsService.GetCollectedTactics(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取已收集锦囊失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取已收集锦囊成功",
		"data":    collectedTactics,
	})
}

// UpgradeTactics 升级锦囊
func (h *TacticsHandler) UpgradeTactics(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request struct {
		TacticsID string `json:"tactics_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	err := h.tacticsService.UpgradeTactics(userID.(uint), request.TacticsID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "升级锦囊失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "升级锦囊成功",
		"data": map[string]interface{}{
			"tactics_id": request.TacticsID,
		},
	})
}

// UseTactics 使用锦囊
func (h *TacticsHandler) UseTactics(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request struct {
		TacticsID string `json:"tactics_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	result, err := h.tacticsService.UseTactics(userID.(uint), request.TacticsID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "使用锦囊失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "使用锦囊成功",
		"data":    result,
	})
}

// GetTacticsByRarity 根据稀有度获取锦囊
func (h *TacticsHandler) GetTacticsByRarity(c *gin.Context) {
	rarity := c.Query("rarity")
	if rarity == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "缺少稀有度参数",
		})
		return
	}

	tacticsList, err := h.tacticsService.GetTacticsByRarity(rarity)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取锦囊失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取锦囊成功",
		"data":    tacticsList,
	})
}

// GetTacticsStatistics 获取锦囊统计
func (h *TacticsHandler) GetTacticsStatistics(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	statistics, err := h.tacticsService.GetTacticsStatistics(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取锦囊统计失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取锦囊统计成功",
		"data":    statistics,
	})
}
