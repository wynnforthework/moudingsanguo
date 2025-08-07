package handler

import (
	"moudingsanguo-server/internal/service"
	"net/http"

	"github.com/gin-gonic/gin"
)

type PvpHandler struct {
	pvpService *service.PvpService
}

func NewPvpHandler(pvpService *service.PvpService) *PvpHandler {
	return &PvpHandler{
		pvpService: pvpService,
	}
}

// CreateRoom 创建PVP房间
func (h *PvpHandler) CreateRoom(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	roomData, err := h.pvpService.CreateRoom(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "创建房间失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "创建房间成功",
		"data":    roomData,
	})
}

// JoinRoom 加入PVP房间
func (h *PvpHandler) JoinRoom(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request struct {
		RoomID string `json:"room_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	roomData, err := h.pvpService.JoinRoom(userID.(uint), request.RoomID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "加入房间失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "加入房间成功",
		"data":    roomData,
	})
}

// GetRoom 获取房间信息
func (h *PvpHandler) GetRoom(c *gin.Context) {
	roomID := c.Param("id")
	if roomID == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "房间ID不能为空",
		})
		return
	}

	roomData, err := h.pvpService.GetRoom(roomID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取房间信息失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取房间信息成功",
		"data":    roomData,
	})
}

// CloseRoom 关闭房间
func (h *PvpHandler) CloseRoom(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	roomID := c.Param("id")
	if roomID == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "房间ID不能为空",
		})
		return
	}

	err := h.pvpService.CloseRoom(userID.(uint), roomID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "关闭房间失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "关闭房间成功",
	})
}

// StartPvpBattle 开始PVP战斗
func (h *PvpHandler) StartPvpBattle(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request struct {
		RoomID string `json:"room_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	battleData, err := h.pvpService.StartPvpBattle(userID.(uint), request.RoomID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "开始PVP战斗失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "开始PVP战斗成功",
		"data":    battleData,
	})
}

// EndPvpBattle 结束PVP战斗
func (h *PvpHandler) EndPvpBattle(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	var request struct {
		RoomID       string                 `json:"room_id" binding:"required"`
		BattleResult map[string]interface{} `json:"battle_result" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "请求参数错误",
			"details": err.Error(),
		})
		return
	}

	result, err := h.pvpService.EndPvpBattle(userID.(uint), request.RoomID, request.BattleResult)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "结束PVP战斗失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "结束PVP战斗成功",
		"data":    result,
	})
}

// GetPvpHistory 获取PVP历史
func (h *PvpHandler) GetPvpHistory(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "用户未认证",
		})
		return
	}

	history, err := h.pvpService.GetPvpHistory(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "获取PVP历史失败",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "获取PVP历史成功",
		"data":    history,
	})
}
