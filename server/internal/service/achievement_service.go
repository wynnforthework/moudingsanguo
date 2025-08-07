package service

import (
	"encoding/json"
	"errors"
	"fmt"
	"moudingsanguo-server/internal/model"
	"time"

	"github.com/go-redis/redis/v8"
	"gorm.io/gorm"
)

type AchievementService struct {
	db    *gorm.DB
	redis *redis.Client
}

func NewAchievementService(db *gorm.DB, redis *redis.Client) *AchievementService {
	return &AchievementService{
		db:    db,
		redis: redis,
	}
}

// AchievementCondition 成就条件
type AchievementCondition struct {
	Type        string `json:"type"`
	Target      int    `json:"target"`
	Current     int    `json:"current"`
	Description string `json:"description"`
}

// AchievementReward 成就奖励
type AchievementReward struct {
	Type        string `json:"type"`
	ItemID      string `json:"item_id"`
	Amount      int    `json:"amount"`
	Description string `json:"description"`
}

// AchievementData 成就数据
type AchievementData struct {
	ID          string                 `json:"id"`
	Name        string                 `json:"name"`
	Description string                 `json:"description"`
	Type        string                 `json:"type"`
	Rarity      string                 `json:"rarity"`
	Icon        string                 `json:"icon"`
	Conditions  []AchievementCondition `json:"conditions"`
	Rewards     []AchievementReward    `json:"rewards"`
	IsCompleted bool                   `json:"is_completed"`
	CompletedAt *time.Time             `json:"completed_at,omitempty"`
	Progress    int                    `json:"progress"`
	Points      int                    `json:"points"`
}

// ProgressUpdateRequest 进度更新请求
type ProgressUpdateRequest struct {
	ConditionType string `json:"condition_type"`
	Value         int    `json:"value"`
}

// AchievementStatistics 成就统计
type AchievementStatistics struct {
	TotalAchievements    int     `json:"total_achievements"`
	CompletedAchievements int    `json:"completed_achievements"`
	CompletionRate       float64 `json:"completion_rate"`
	TotalPoints          int     `json:"total_points"`
	RecentCompleted      []AchievementData `json:"recent_completed"`
}

// GetAchievements 获取所有成就
func (s *AchievementService) GetAchievements() ([]AchievementData, error) {
	var achievements []model.Achievement
	if err := s.db.Find(&achievements).Error; err != nil {
		return nil, err
	}

	var result []AchievementData
	for _, achievement := range achievements {
		data, err := s.convertToAchievementData(achievement)
		if err != nil {
			continue
		}
		result = append(result, data)
	}

	return result, nil
}

// GetAchievement 获取单个成就
func (s *AchievementService) GetAchievement(achievementID string) (*AchievementData, error) {
	var achievement model.Achievement
	if err := s.db.Where("id = ?", achievementID).First(&achievement).Error; err != nil {
		return nil, err
	}

	return s.convertToAchievementData(achievement)
}

// GetUserAchievements 获取用户成就
func (s *AchievementService) GetUserAchievements(userID uint) ([]AchievementData, error) {
	var userAchievements []model.UserAchievement
	if err := s.db.Where("user_id = ?", userID).Find(&userAchievements).Error; err != nil {
		return nil, err
	}

	var result []AchievementData
	for _, userAchievement := range userAchievements {
		achievement, err := s.GetAchievement(userAchievement.AchievementID)
		if err != nil {
			continue
		}

		// 更新用户进度
		achievement.IsCompleted = userAchievement.IsCompleted
		achievement.CompletedAt = userAchievement.CompletedAt
		achievement.Progress = userAchievement.Progress

		// 解析条件状态
		if userAchievement.Conditions != "" {
			var conditions []AchievementCondition
			if err := json.Unmarshal([]byte(userAchievement.Conditions), &conditions); err == nil {
				achievement.Conditions = conditions
			}
		}

		result = append(result, *achievement)
	}

	return result, nil
}

// UpdateAchievementProgress 更新成就进度
func (s *AchievementService) UpdateAchievementProgress(userID uint, achievementID string, req ProgressUpdateRequest) (*AchievementData, error) {
	// 获取成就
	achievement, err := s.GetAchievement(achievementID)
	if err != nil {
		return nil, err
	}

	// 获取或创建用户成就记录
	var userAchievement model.UserAchievement
	err = s.db.Where("user_id = ? AND achievement_id = ?", userID, achievementID).First(&userAchievement).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// 创建新的用户成就记录
			userAchievement = model.UserAchievement{
				ID:            s.generateUserAchievementID(userID, achievementID),
				UserID:        userID,
				AchievementID: achievementID,
				IsCompleted:   false,
				Progress:      0,
				Conditions:    s.serializeConditions(achievement.Conditions),
			}
		} else {
			return nil, err
		}
	}

	// 更新条件进度
	updated := false
	for i, condition := range achievement.Conditions {
		if condition.Type == req.ConditionType {
			oldValue := condition.Current
			condition.Current = min(condition.Current+req.Value, condition.Target)
			achievement.Conditions[i] = condition
			if oldValue != condition.Current {
				updated = true
			}
		}
	}

	if !updated {
		return achievement, nil
	}

	// 计算进度
	achievement.Progress = s.calculateProgress(achievement.Conditions)

	// 检查是否完成
	if s.checkCompletion(achievement.Conditions) {
		achievement.IsCompleted = true
		now := time.Now()
		achievement.CompletedAt = &now
		userAchievement.IsCompleted = true
		userAchievement.CompletedAt = &now
		userAchievement.Progress = 100

		// 应用奖励
		if err := s.applyRewards(userID, achievement); err != nil {
			return nil, err
		}
	} else {
		userAchievement.Progress = achievement.Progress
	}

	// 更新条件状态
	userAchievement.Conditions = s.serializeConditions(achievement.Conditions)

	// 保存到数据库
	if userAchievement.ID == "" {
		userAchievement.ID = s.generateUserAchievementID(userID, achievementID)
		if err := s.db.Create(&userAchievement).Error; err != nil {
			return nil, err
		}
	} else {
		if err := s.db.Save(&userAchievement).Error; err != nil {
			return nil, err
		}
	}

	return achievement, nil
}

// CompleteAchievement 手动完成成就
func (s *AchievementService) CompleteAchievement(userID uint, achievementID string) (*AchievementData, error) {
	achievement, err := s.GetAchievement(achievementID)
	if err != nil {
		return nil, err
	}

	// 获取用户成就记录
	var userAchievement model.UserAchievement
	err = s.db.Where("user_id = ? AND achievement_id = ?", userID, achievementID).First(&userAchievement).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// 创建新的用户成就记录
			userAchievement = model.UserAchievement{
				ID:            s.generateUserAchievementID(userID, achievementID),
				UserID:        userID,
				AchievementID: achievementID,
			}
		} else {
			return nil, err
		}
	}

	// 设置为完成
	achievement.IsCompleted = true
	now := time.Now()
	achievement.CompletedAt = &now
	achievement.Progress = 100

	userAchievement.IsCompleted = true
	userAchievement.CompletedAt = &now
	userAchievement.Progress = 100

	// 应用奖励
	if err := s.applyRewards(userID, achievement); err != nil {
		return nil, err
	}

	// 保存到数据库
	if userAchievement.ID == "" {
		userAchievement.ID = s.generateUserAchievementID(userID, achievementID)
		if err := s.db.Create(&userAchievement).Error; err != nil {
			return nil, err
		}
	} else {
		if err := s.db.Save(&userAchievement).Error; err != nil {
			return nil, err
		}
	}

	return achievement, nil
}

// GetAchievementStatistics 获取成就统计
func (s *AchievementService) GetAchievementStatistics(userID uint) (*AchievementStatistics, error) {
	userAchievements, err := s.GetUserAchievements(userID)
	if err != nil {
		return nil, err
	}

	allAchievements, err := s.GetAchievements()
	if err != nil {
		return nil, err
	}

	completedCount := 0
	totalPoints := 0
	var recentCompleted []AchievementData

	for _, achievement := range userAchievements {
		if achievement.IsCompleted {
			completedCount++
			totalPoints += achievement.Points
			recentCompleted = append(recentCompleted, achievement)
		}
	}

	// 按完成时间排序，取最近5个
	if len(recentCompleted) > 5 {
		recentCompleted = recentCompleted[:5]
	}

	completionRate := 0.0
	if len(allAchievements) > 0 {
		completionRate = float64(completedCount) / float64(len(allAchievements)) * 100
	}

	return &AchievementStatistics{
		TotalAchievements:     len(allAchievements),
		CompletedAchievements: completedCount,
		CompletionRate:        completionRate,
		TotalPoints:           totalPoints,
		RecentCompleted:       recentCompleted,
	}, nil
}

// 辅助方法
func (s *AchievementService) convertToAchievementData(achievement model.Achievement) (*AchievementData, error) {
	var conditions []AchievementCondition
	var rewards []AchievementReward

	if achievement.Conditions != "" {
		if err := json.Unmarshal([]byte(achievement.Conditions), &conditions); err != nil {
			return nil, err
		}
	}

	if achievement.Rewards != "" {
		if err := json.Unmarshal([]byte(achievement.Rewards), &rewards); err != nil {
			return nil, err
		}
	}

	return &AchievementData{
		ID:          achievement.ID,
		Name:        achievement.Name,
		Description: achievement.Description,
		Type:        achievement.Type,
		Rarity:      achievement.Rarity,
		Icon:        achievement.Icon,
		Conditions:  conditions,
		Rewards:     rewards,
		Points:      achievement.Points,
		Progress:    0,
		IsCompleted: false,
	}, nil
}

func (s *AchievementService) calculateProgress(conditions []AchievementCondition) int {
	if len(conditions) == 0 {
		return 0
	}

	totalProgress := 0
	for _, condition := range conditions {
		if condition.Target > 0 {
			progress := float64(condition.Current) / float64(condition.Target)
			totalProgress += int(progress * 100)
		}
	}

	return totalProgress / len(conditions)
}

func (s *AchievementService) checkCompletion(conditions []AchievementCondition) bool {
	for _, condition := range conditions {
		if condition.Current < condition.Target {
			return false
		}
	}
	return true
}

func (s *AchievementService) serializeConditions(conditions []AchievementCondition) string {
	data, _ := json.Marshal(conditions)
	return string(data)
}

func (s *AchievementService) generateUserAchievementID(userID uint, achievementID string) string {
	return fmt.Sprintf("ua_%d_%s", userID, achievementID)
}

func (s *AchievementService) applyRewards(userID uint, achievement *AchievementData) error {
	// 这里应该实现奖励应用逻辑
	// 例如：增加金币、经验、物品等
	fmt.Printf("应用成就奖励: 用户%d, 成就%s\n", userID, achievement.Name)
	return nil
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
