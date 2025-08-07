package handler

import (
	"moudingsanguo-server/internal/service"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type LeaderboardHandler struct {
	leaderboardService *service.LeaderboardService
}

func NewLeaderboardHandler(leaderboardService *service.LeaderboardService) *LeaderboardHandler {
	return &LeaderboardHandler{
		leaderboardService: leaderboardService,
	}
}

// GetLeaderboard 获取排行榜
func (h *LeaderboardHandler) GetLeaderboard(c *gin.Context) {
	leaderboardType := c.Param("type")
	period := c.Param("period")

	if leaderboardType == "" || period == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "排行榜类型和周期不能为空",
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

	leaderboard, err := h.leaderboardService.GetLeaderboard(leaderboardType, period, userIDUint)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取排行榜失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    leaderboard,
	})
}

// UpdateUserScore 更新用户分数
func (h *LeaderboardHandler) UpdateUserScore(c *gin.Context) {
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
		LeaderboardType string `json:"leaderboard_type" binding:"required"`
		Period          string `json:"period" binding:"required"`
		Score           int    `json:"score" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "请求参数错误",
			"error":   err.Error(),
		})
		return
	}

	err := h.leaderboardService.UpdateUserScore(userIDUint, req.LeaderboardType, req.Period, req.Score)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "更新分数失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "分数更新成功",
	})
}

// GetUserRank 获取用户排名
func (h *LeaderboardHandler) GetUserRank(c *gin.Context) {
	leaderboardType := c.Param("type")
	period := c.Param("period")

	if leaderboardType == "" || period == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "排行榜类型和周期不能为空",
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

	rank, score, err := h.leaderboardService.GetUserRank(userIDUint, leaderboardType, period)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取用户排名失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data": gin.H{
			"rank":  rank,
			"score": score,
		},
	})
}

// GetLeaderboardStatistics 获取排行榜统计
func (h *LeaderboardHandler) GetLeaderboardStatistics(c *gin.Context) {
	statistics, err := h.leaderboardService.GetLeaderboardStatistics()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取排行榜统计失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    statistics,
	})
}

// GetLeaderboardByType 按类型获取排行榜
func (h *LeaderboardHandler) GetLeaderboardByType(c *gin.Context) {
	leaderboardType := c.Param("type")
	if leaderboardType == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "排行榜类型不能为空",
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

	leaderboards, err := h.leaderboardService.GetLeaderboardByType(leaderboardType, userIDUint)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取排行榜失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    leaderboards,
	})
}

// GetLeaderboardByPeriod 按周期获取排行榜
func (h *LeaderboardHandler) GetLeaderboardByPeriod(c *gin.Context) {
	period := c.Param("period")
	if period == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "排行榜周期不能为空",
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

	leaderboards, err := h.leaderboardService.GetLeaderboardByPeriod(period, userIDUint)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取排行榜失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    leaderboards,
	})
}

// BatchUpdateScores 批量更新分数
func (h *LeaderboardHandler) BatchUpdateScores(c *gin.Context) {
	var req struct {
		Updates []struct {
			UserID          uint   `json:"user_id" binding:"required"`
			LeaderboardType string `json:"leaderboard_type" binding:"required"`
			Period          string `json:"period" binding:"required"`
			Score           int    `json:"score" binding:"required"`
		} `json:"updates" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "请求参数错误",
			"error":   err.Error(),
		})
		return
	}

	err := h.leaderboardService.BatchUpdateScores(req.Updates)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "批量更新分数失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "批量更新成功",
	})
}

// CreateLeaderboardSnapshot 创建排行榜快照
func (h *LeaderboardHandler) CreateLeaderboardSnapshot(c *gin.Context) {
	leaderboardType := c.Param("type")
	period := c.Param("period")

	if leaderboardType == "" || period == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "排行榜类型和周期不能为空",
		})
		return
	}

	err := h.leaderboardService.CreateLeaderboardSnapshot(leaderboardType, period)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "创建排行榜快照失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "快照创建成功",
	})
}

// GetLeaderboardHistory 获取排行榜历史
func (h *LeaderboardHandler) GetLeaderboardHistory(c *gin.Context) {
	leaderboardType := c.Param("type")
	period := c.Param("period")

	if leaderboardType == "" || period == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"success": false,
			"message": "排行榜类型和周期不能为空",
		})
		return
	}

	limitStr := c.DefaultQuery("limit", "10")
	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		limit = 10
	}

	history, err := h.leaderboardService.GetLeaderboardHistory(leaderboardType, period, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "获取排行榜历史失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    history,
	})
}

// CleanupExpiredData 清理过期数据
func (h *LeaderboardHandler) CleanupExpiredData(c *gin.Context) {
	err := h.leaderboardService.CleanupExpiredData()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "清理过期数据失败",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "数据清理成功",
	})
}
