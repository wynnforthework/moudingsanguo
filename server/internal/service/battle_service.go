package service

import (
	"encoding/json"
	"errors"
	"moudingsanguo-server/internal/model"

	"github.com/go-redis/redis/v8"
	"gorm.io/gorm"
)

type BattleService struct {
	db    *gorm.DB
	redis *redis.Client
}

func NewBattleService(db *gorm.DB, redis *redis.Client) *BattleService {
	return &BattleService{
		db:    db,
		redis: redis,
	}
}

// GetLevels 获取关卡列表
func (s *BattleService) GetLevels() ([]map[string]interface{}, error) {
	var levels []model.Level
	result := s.db.Find(&levels)
	if result.Error != nil {
		return nil, result.Error
	}

	var levelList []map[string]interface{}
	for _, level := range levels {
		levelData := map[string]interface{}{
			"id":           level.LevelID,
			"name":         level.Name,
			"description":  level.Description,
			"enemy_data":   level.EnemyData,
			"rewards":      level.Rewards,
			"requirements": level.Requirements,
		}
		levelList = append(levelList, levelData)
	}

	return levelList, nil
}

// GetLevel 获取关卡详情
func (s *BattleService) GetLevel(levelID int) (*model.Level, error) {
	var level model.Level
	result := s.db.Where("level_id = ?", levelID).First(&level)
	if result.Error != nil {
		return nil, result.Error
	}
	return &level, nil
}

// StartBattle 开始战斗
func (s *BattleService) StartBattle(userID uint, levelID int) (map[string]interface{}, error) {
	// 获取关卡信息
	level, err := s.GetLevel(levelID)
	if err != nil {
		return nil, err
	}

	// 检查用户体力
	var user model.User
	if err := s.db.First(&user, userID).Error; err != nil {
		return nil, err
	}

	// 解析关卡要求
	var requirements map[string]interface{}
	if err := json.Unmarshal([]byte(level.Requirements), &requirements); err != nil {
		return nil, err
	}

	energyCost := 5 // 默认体力消耗
	if cost, ok := requirements["energy_cost"].(float64); ok {
		energyCost = int(cost)
	}

	if user.Energy < energyCost {
		return nil, errors.New("体力不足")
	}

	// 扣除体力
	user.Energy -= energyCost
	s.db.Save(&user)

	// 生成战斗ID
	battleID := generateBattleID()

	// 解析敌人数据
	var enemyData []map[string]interface{}
	if err := json.Unmarshal([]byte(level.EnemyData), &enemyData); err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"battle_id":   battleID,
		"level_id":    levelID,
		"enemies":     enemyData,
		"energy_cost": energyCost,
	}, nil
}

// EndBattle 结束战斗
func (s *BattleService) EndBattle(userID uint, battleData map[string]interface{}) (map[string]interface{}, error) {
	// 解析战斗结果
	result := battleData["result"].(string)
	levelID := int(battleData["level_id"].(float64))

	// 获取关卡信息
	level, err := s.GetLevel(levelID)
	if err != nil {
		return nil, err
	}

	// 解析奖励数据
	var rewards []map[string]interface{}
	if err := json.Unmarshal([]byte(level.Rewards), &rewards); err != nil {
		return nil, err
	}

	// 计算实际奖励
	actualRewards := calculateRewards(rewards, result == "win")

	// 更新用户数据
	var user model.User
	if err := s.db.First(&user, userID).Error; err != nil {
		return nil, err
	}

	// 应用奖励
	for _, reward := range actualRewards {
		switch reward["type"] {
		case "gold":
			user.Gold += int(reward["amount"].(float64))
		case "exp":
			user.Exp += int(reward["amount"].(float64))
		case "grain":
			user.Grain += int(reward["amount"].(float64))
		}
	}

	// 检查升级
	if user.Exp >= getExpRequired(user.Level) {
		user.Level++
		user.Exp -= getExpRequired(user.Level - 1)
	}

	s.db.Save(&user)

	// 记录战斗历史
	battleRecord := model.BattleRecord{
		UserID:  userID,
		Type:    "pve",
		LevelID: &levelID,
		Result:  result,
		Rewards: string(mustMarshal(actualRewards)),
	}
	s.db.Create(&battleRecord)

	return map[string]interface{}{
		"result":  result,
		"rewards": actualRewards,
		"user": map[string]interface{}{
			"level":  user.Level,
			"exp":    user.Exp,
			"gold":   user.Gold,
			"grain":  user.Grain,
			"energy": user.Energy,
		},
	}, nil
}

// GetBattleHistory 获取战斗历史
func (s *BattleService) GetBattleHistory(userID uint) ([]map[string]interface{}, error) {
	var records []model.BattleRecord
	result := s.db.Where("user_id = ?", userID).Order("created_at DESC").Limit(20).Find(&records)
	if result.Error != nil {
		return nil, result.Error
	}

	var history []map[string]interface{}
	for _, record := range records {
		historyItem := map[string]interface{}{
			"id":        record.ID,
			"type":      record.Type,
			"level_id":  record.LevelID,
			"result":    record.Result,
			"rewards":   record.Rewards,
			"timestamp": record.CreatedAt,
		}
		history = append(history, historyItem)
	}

	return history, nil
}

// 辅助函数
func generateBattleID() string {
	return "battle_" + generateRandomString(8)
}

func calculateRewards(rewards []map[string]interface{}, isWin bool) []map[string]interface{} {
	if !isWin {
		// 失败时只给基础奖励
		return []map[string]interface{}{
			{"type": "exp", "amount": 10},
		}
	}

	var actualRewards []map[string]interface{}
	for _, reward := range rewards {
		probability := reward["probability"].(float64)
		if probability >= 1.0 || randomFloat() < probability {
			actualRewards = append(actualRewards, reward)
		}
	}

	return actualRewards
}

func getExpRequired(level int) int {
	return int(100 * pow(1.2, float64(level-1)))
}

func randomFloat() float64 {
	return float64(generateRandomInt(0, 100)) / 100.0
}

func pow(x, y float64) float64 {
	result := 1.0
	for i := 0; i < int(y); i++ {
		result *= x
	}
	return result
}

func generateRandomString(length int) string {
	const charset = "abcdefghijklmnopqrstuvwxyz0123456789"
	result := make([]byte, length)
	for i := range result {
		result[i] = charset[generateRandomInt(0, len(charset)-1)]
	}
	return string(result)
}

func generateRandomInt(min, max int) int {
	return min + (generateRandomInt(0, max-min))
}

func mustMarshal(v interface{}) []byte {
	data, _ := json.Marshal(v)
	return data
}
