package service

import (
	"encoding/json"
	"errors"
	"moudingsanguo-server/internal/model"

	"github.com/go-redis/redis/v8"
	"gorm.io/gorm"
)

type TacticsService struct {
	db    *gorm.DB
	redis *redis.Client
}

func NewTacticsService(db *gorm.DB, redis *redis.Client) *TacticsService {
	return &TacticsService{
		db:    db,
		redis: redis,
	}
}

// GetTacticsList 获取锦囊列表
func (s *TacticsService) GetTacticsList() ([]map[string]interface{}, error) {
	var tactics []model.Tactics
	result := s.db.Find(&tactics)
	if result.Error != nil {
		return nil, result.Error
	}

	var tacticsList []map[string]interface{}
	for _, tactic := range tactics {
		tacticsData := map[string]interface{}{
			"id":          tactic.TacticsID,
			"name":        tactic.Name,
			"description": tactic.Description,
			"rarity":      tactic.Rarity,
			"effect":      tactic.Effect,
		}
		tacticsList = append(tacticsList, tacticsData)
	}

	return tacticsList, nil
}

// GetTactics 获取锦囊详情
func (s *TacticsService) GetTactics(tacticsID string) (*model.Tactics, error) {
	var tactics model.Tactics
	result := s.db.Where("tactics_id = ?", tacticsID).First(&tactics)
	if result.Error != nil {
		return nil, result.Error
	}
	return &tactics, nil
}

// CollectTactics 收集锦囊
func (s *TacticsService) CollectTactics(userID uint, tacticsID string) error {
	// 检查锦囊是否存在
	var tactics model.Tactics
	if err := s.db.Where("tactics_id = ?", tacticsID).First(&tactics).Error; err != nil {
		return errors.New("锦囊不存在")
	}

	// 检查用户是否已拥有该锦囊
	var userTactics model.UserTactics
	result := s.db.Where("user_id = ? AND tactics_id = ?", userID, tacticsID).First(&userTactics)

	if result.Error != nil {
		if errors.Is(result.Error, gorm.ErrRecordNotFound) {
			// 用户未拥有该锦囊，创建新记录
			userTactics = model.UserTactics{
				UserID:    userID,
				TacticsID: tacticsID,
				Quantity:  1,
			}
			return s.db.Create(&userTactics).Error
		}
		return result.Error
	}

	// 用户已拥有该锦囊，增加数量
	userTactics.Quantity++
	return s.db.Save(&userTactics).Error
}

// GetCollectedTactics 获取用户已收集的锦囊
func (s *TacticsService) GetCollectedTactics(userID uint) ([]map[string]interface{}, error) {
	var userTactics []model.UserTactics
	result := s.db.Where("user_id = ?", userID).Find(&userTactics)
	if result.Error != nil {
		return nil, result.Error
	}

	var collectedTactics []map[string]interface{}
	for _, userTactic := range userTactics {
		// 获取锦囊详情
		var tactics model.Tactics
		if err := s.db.Where("tactics_id = ?", userTactic.TacticsID).First(&tactics).Error; err != nil {
			continue
		}

		tacticsData := map[string]interface{}{
			"id":          tactics.TacticsID,
			"name":        tactics.Name,
			"description": tactics.Description,
			"rarity":      tactics.Rarity,
			"effect":      tactics.Effect,
			"quantity":    userTactic.Quantity,
		}
		collectedTactics = append(collectedTactics, tacticsData)
	}

	return collectedTactics, nil
}

// UpgradeTactics 升级锦囊
func (s *TacticsService) UpgradeTactics(userID uint, tacticsID string) error {
	// 检查用户是否拥有该锦囊
	var userTactics model.UserTactics
	if err := s.db.Where("user_id = ? AND tactics_id = ?", userID, tacticsID).First(&userTactics).Error; err != nil {
		return errors.New("用户未拥有该锦囊")
	}

	// 检查升级条件（这里简化处理，实际应该有更复杂的升级逻辑）
	if userTactics.Quantity < 2 {
		return errors.New("锦囊数量不足，无法升级")
	}

	// 扣除锦囊数量进行升级
	userTactics.Quantity -= 2
	return s.db.Save(&userTactics).Error
}

// UseTactics 使用锦囊
func (s *TacticsService) UseTactics(userID uint, tacticsID string) (map[string]interface{}, error) {
	// 检查用户是否拥有该锦囊
	var userTactics model.UserTactics
	if err := s.db.Where("user_id = ? AND tactics_id = ?", userID, tacticsID).First(&userTactics).Error; err != nil {
		return nil, errors.New("用户未拥有该锦囊")
	}

	if userTactics.Quantity <= 0 {
		return nil, errors.New("锦囊数量不足")
	}

	// 获取锦囊详情
	var tactics model.Tactics
	if err := s.db.Where("tactics_id = ?", tacticsID).First(&tactics).Error; err != nil {
		return nil, err
	}

	// 解析锦囊效果
	var effect map[string]interface{}
	if err := json.Unmarshal([]byte(tactics.Effect), &effect); err != nil {
		return nil, err
	}

	// 减少锦囊数量
	userTactics.Quantity--
	if err := s.db.Save(&userTactics).Error; err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"tactics_id": tacticsID,
		"effect":     effect,
		"remaining":  userTactics.Quantity,
	}, nil
}

// GetTacticsByRarity 根据稀有度获取锦囊
func (s *TacticsService) GetTacticsByRarity(rarity string) ([]map[string]interface{}, error) {
	var tactics []model.Tactics
	result := s.db.Where("rarity = ?", rarity).Find(&tactics)
	if result.Error != nil {
		return nil, result.Error
	}

	var tacticsList []map[string]interface{}
	for _, tactic := range tactics {
		tacticsData := map[string]interface{}{
			"id":          tactic.TacticsID,
			"name":        tactic.Name,
			"description": tactic.Description,
			"rarity":      tactic.Rarity,
			"effect":      tactic.Effect,
		}
		tacticsList = append(tacticsList, tacticsData)
	}

	return tacticsList, nil
}

// GetTacticsStatistics 获取锦囊统计信息
func (s *TacticsService) GetTacticsStatistics(userID uint) (map[string]interface{}, error) {
	var totalCount int64
	if err := s.db.Model(&model.UserTactics{}).Where("user_id = ?", userID).Count(&totalCount).Error; err != nil {
		return nil, err
	}

	var rarityStats []map[string]interface{}
	rarities := []string{"common", "rare", "epic", "legendary"}

	for _, rarity := range rarities {
		var count int64
		if err := s.db.Model(&model.UserTactics{}).
			Joins("JOIN tactics ON user_tactics.tactics_id = tactics.tactics_id").
			Where("user_tactics.user_id = ? AND tactics.rarity = ?", userID, rarity).
			Count(&count).Error; err != nil {
			continue
		}

		rarityStats = append(rarityStats, map[string]interface{}{
			"rarity": rarity,
			"count":  count,
		})
	}

	return map[string]interface{}{
		"total_count":  totalCount,
		"rarity_stats": rarityStats,
	}, nil
}
