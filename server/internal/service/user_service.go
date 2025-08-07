package service

import (
	"encoding/json"
	"errors"
	"moudingsanguo-server/internal/model"

	"github.com/go-redis/redis/v8"
	"gorm.io/gorm"
)

type UserService struct {
	db    *gorm.DB
	redis *redis.Client
}

func NewUserService(db *gorm.DB, redis *redis.Client) *UserService {
	return &UserService{
		db:    db,
		redis: redis,
	}
}

// Login 用户登录
func (s *UserService) Login(openID string, userInfo map[string]interface{}) (*model.User, error) {
	var user model.User

	// 查找用户
	result := s.db.Where("open_id = ?", openID).First(&user)
	if result.Error != nil {
		if errors.Is(result.Error, gorm.ErrRecordNotFound) {
			// 用户不存在，创建新用户
			nickname := "用户"
			if name, ok := userInfo["nickName"].(string); ok {
				nickname = name
			}

			avatar := ""
			if avatarURL, ok := userInfo["avatarUrl"].(string); ok {
				avatar = avatarURL
			}

			user = model.User{
				OpenID:   openID,
				Nickname: nickname,
				Avatar:   avatar,
				Level:    1,
				Exp:      0,
				Energy:   100,
				Gold:     1000,
				Grain:    50,
				Power:    100,
				Troops:   1000,
			}

			if err := s.db.Create(&user).Error; err != nil {
				return nil, err
			}

			// 创建用户游戏数据
			userData := model.UserData{
				UserID:           user.ID,
				UnlockedLevels:   "[]",
				CollectedTactics: "[]",
				BattleHistory:    "[]",
			}

			if err := s.db.Create(&userData).Error; err != nil {
				return nil, err
			}
		} else {
			return nil, result.Error
		}
	}

	return &user, nil
}

// GetUserData 获取用户游戏数据
func (s *UserService) GetUserData(userID uint) (*model.UserData, error) {
	var userData model.UserData
	result := s.db.Where("user_id = ?", userID).First(&userData)
	if result.Error != nil {
		return nil, result.Error
	}
	return &userData, nil
}

// UpdateUserData 更新用户游戏数据
func (s *UserService) UpdateUserData(userID uint, data map[string]interface{}) error {
	var userData model.UserData
	result := s.db.Where("user_id = ?", userID).First(&userData)
	if result.Error != nil {
		return result.Error
	}

	// 更新字段
	if unlockedLevels, ok := data["unlocked_levels"].(string); ok {
		userData.UnlockedLevels = unlockedLevels
	}
	if collectedTactics, ok := data["collected_tactics"].(string); ok {
		userData.CollectedTactics = collectedTactics
	}
	if battleHistory, ok := data["battle_history"].(string); ok {
		userData.BattleHistory = battleHistory
	}

	return s.db.Save(&userData).Error
}

// GetUserByID 根据ID获取用户
func (s *UserService) GetUserByID(userID uint) (*model.User, error) {
	var user model.User
	result := s.db.First(&user, userID)
	if result.Error != nil {
		return nil, result.Error
	}
	return &user, nil
}

// UpdateUser 更新用户信息
func (s *UserService) UpdateUser(userID uint, updates map[string]interface{}) error {
	return s.db.Model(&model.User{}).Where("id = ?", userID).Updates(updates).Error
}

// GetUserProfile 获取用户完整信息
func (s *UserService) GetUserProfile(userID uint) (map[string]interface{}, error) {
	user, err := s.GetUserByID(userID)
	if err != nil {
		return nil, err
	}

	userData, err := s.GetUserData(userID)
	if err != nil {
		return nil, err
	}

	// 解析JSON字段
	var unlockedLevels []int
	var collectedTactics []string
	var battleHistory []map[string]interface{}

	json.Unmarshal([]byte(userData.UnlockedLevels), &unlockedLevels)
	json.Unmarshal([]byte(userData.CollectedTactics), &collectedTactics)
	json.Unmarshal([]byte(userData.BattleHistory), &battleHistory)

	profile := map[string]interface{}{
		"user": map[string]interface{}{
			"id":         user.ID,
			"open_id":    user.OpenID,
			"nickname":   user.Nickname,
			"avatar":     user.Avatar,
			"level":      user.Level,
			"exp":        user.Exp,
			"energy":     user.Energy,
			"gold":       user.Gold,
			"grain":      user.Grain,
			"power":      user.Power,
			"troops":     user.Troops,
			"created_at": user.CreatedAt,
		},
		"game_data": map[string]interface{}{
			"unlocked_levels":   unlockedLevels,
			"collected_tactics": collectedTactics,
			"battle_history":    battleHistory,
		},
	}

	return profile, nil
}
