package handler

import (
	"moudingsanguo-server/internal/service"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type AchievementHandler struct {
	achievementService *service.AchievementService
}

func NewAchievementHandler(achievementService *service.AchievementService) *AchievementHandler {
	return &AchievementHandler{
		achievementService: achievementService,
	}
}

// GetAchievements 获取所有成就
func (h *AchievementHandler) GetAchievements(c *gin.Context) {
	achievements, err := h.achievementService.GetAchievements()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取成就列表失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    achievements,
	})
}

// GetAchievement 获取单个成就
func (h *AchievementHandler) GetAchievement(c *gin.Context) {
	achievementID := c.Param("id")
	if achievementID == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "成就ID不能为空",
		})
		return
	}

	achievement, err := h.achievementService.GetAchievement(achievementID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"success": false,
			"message": "成就不存在",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    achievement,
	})
}

// GetUserAchievements 获取用户成就
func (h *AchievementHandler) GetUserAchievements(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "用户未认证",
		})
		return
	}

	userIDUint, ok := userID.(uint)
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "用户ID格式错误",
		})
		return
	}

	achievements, err := h.achievementService.GetUserAchievements(userIDUint)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取用户成就失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    achievements,
	})
}

// UpdateAchievementProgress 更新成就进度
func (h *AchievementHandler) UpdateAchievementProgress(c *gin.Context) {
	achievementID := c.Param("id")
	if achievementID == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "成就ID不能为空",
		})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "用户未认证",
		})
		return
	}

	userIDUint, ok := userID.(uint)
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "用户ID格式错误",
		})
		return
	}

	var req service.ProgressUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "请求参数错误",
			"error":   err.Error(),
		})
		return
	}

	achievement, err := h.achievementService.UpdateAchievementProgress(userIDUint, achievementID, req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "更新成就进度失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    achievement,
		"message": "进度更新成功",
	})
}

// CompleteAchievement 手动完成成就
func (h *AchievementHandler) CompleteAchievement(c *gin.Context) {
	achievementID := c.Param("id")
	if achievementID == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "成就ID不能为空",
		})
		return
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "用户未认证",
		})
		return
	}

	userIDUint, ok := userID.(uint)
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "用户ID格式错误",
		})
		return
	}

	achievement, err := h.achievementService.CompleteAchievement(userIDUint, achievementID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "完成成就失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    achievement,
		"message": "成就完成成功",
	})
}

// GetAchievementStatistics 获取成就统计
func (h *AchievementHandler) GetAchievementStatistics(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "用户未认证",
		})
		return
	}

	userIDUint, ok := userID.(uint)
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "用户ID格式错误",
		})
		return
	}

	statistics, err := h.achievementService.GetAchievementStatistics(userIDUint)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取成就统计失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    statistics,
	})
}

// BatchUpdateProgress 批量更新成就进度
func (h *AchievementHandler) BatchUpdateProgress(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "用户未认证",
		})
		return
	}

	userIDUint, ok := userID.(uint)
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "用户ID格式错误",
		})
		return
	}

	var req struct {
		Updates []struct {
			AchievementID string `json:"achievement_id"`
			ConditionType string `json:"condition_type"`
			Value         int    `json:"value"`
		} `json:"updates"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "请求参数错误",
			"error":   err.Error(),
		})
		return
	}

	var results []service.AchievementData
	var completedAchievements []string

	for _, update := range req.Updates {
		progressReq := service.ProgressUpdateRequest{
			ConditionType: update.ConditionType,
			Value:         update.Value,
		}

		achievement, err := h.achievementService.UpdateAchievementProgress(userIDUint, update.AchievementID, progressReq)
		if err != nil {
			continue
		}

		results = append(results, *achievement)

		// 检查是否新完成
		if achievement.IsCompleted {
			completedAchievements = append(completedAchievements, achievement.Name)
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data": gin.H{
			"achievements":           results,
			"completed_achievements": completedAchievements,
		},
		"message": "批量更新成功",
	})
}

// GetAchievementsByType 按类型获取成就
func (h *AchievementHandler) GetAchievementsByType(c *gin.Context) {
	achievementType := c.Param("type")
	if achievementType == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "成就类型不能为空",
		})
		return
	}

	achievements, err := h.achievementService.GetAchievements()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取成就列表失败",
			"error":   err.Error(),
		})
		return
	}

	// 按类型筛选
	var filteredAchievements []service.AchievementData
	for _, achievement := range achievements {
		if achievement.Type == achievementType {
			filteredAchievements = append(filteredAchievements, achievement)
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    filteredAchievements,
	})
}

// GetRecentCompleted 获取最近完成的成就
func (h *AchievementHandler) GetRecentCompleted(c *gin.Context) {
	limitStr := c.DefaultQuery("limit", "5")
	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		limit = 5
	}

	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"success": false,
			"message": "用户未认证",
		})
		return
	}

	userIDUint, ok := userID.(uint)
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "用户ID格式错误",
		})
		return
	}

	achievements, err := h.achievementService.GetUserAchievements(userIDUint)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取用户成就失败",
			"error":   err.Error(),
		})
		return
	}

	// 筛选已完成的成就
	var completedAchievements []service.AchievementData
	for _, achievement := range achievements {
		if achievement.IsCompleted {
			completedAchievements = append(completedAchievements, achievement)
		}
	}

	// 限制数量
	if len(completedAchievements) > limit {
		completedAchievements = completedAchievements[:limit]
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    completedAchievements,
	})
}
