package service

import (
	"encoding/json"
	"errors"
	"fmt"
	"math/rand"
	"moudingsanguo-server/internal/model"
	"time"

	"github.com/go-redis/redis/v8"
	"gorm.io/gorm"
)

type PvpService struct {
	db    *gorm.DB
	redis *redis.Client
}

func NewPvpService(db *gorm.DB, redis *redis.Client) *PvpService {
	return &PvpService{
		db:    db,
		redis: redis,
	}
}

// CreateRoom 创建PVP房间
func (s *PvpService) CreateRoom(userID uint) (map[string]interface{}, error) {
	// 检查用户是否已在房间中
	var existingRoom model.PvpRoom
	if err := s.db.Where("creator_id = ? OR joiner_id = ?", userID, userID).First(&existingRoom).Error; err == nil {
		return nil, errors.New("用户已在房间中")
	}

	// 生成房间ID
	roomID := generateRoomID()

	// 创建房间
	room := model.PvpRoom{
		RoomID:    roomID,
		CreatorID: userID,
		Status:    "waiting",
		BattleData: "{}",
	}

	if err := s.db.Create(&room).Error; err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"room_id":   roomID,
		"creator_id": userID,
		"status":    "waiting",
	}, nil
}

// JoinRoom 加入PVP房间
func (s *PvpService) JoinRoom(userID uint, roomID string) (map[string]interface{}, error) {
	// 检查房间是否存在
	var room model.PvpRoom
	if err := s.db.Where("room_id = ?", roomID).First(&room).Error; err != nil {
		return nil, errors.New("房间不存在")
	}

	// 检查房间状态
	if room.Status != "waiting" {
		return nil, errors.New("房间已满或已开始战斗")
	}

	// 检查是否是创建者
	if room.CreatorID == userID {
		return nil, errors.New("不能加入自己创建的房间")
	}

	// 检查是否已在其他房间
	var existingRoom model.PvpRoom
	if err := s.db.Where("creator_id = ? OR joiner_id = ?", userID, userID).First(&existingRoom).Error; err == nil {
		return nil, errors.New("用户已在其他房间中")
	}

	// 加入房间
	room.JoinerID = &userID
	room.Status = "ready"
	if err := s.db.Save(&room).Error; err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"room_id":   roomID,
		"creator_id": room.CreatorID,
		"joiner_id": userID,
		"status":    "ready",
	}, nil
}

// GetRoom 获取房间信息
func (s *PvpService) GetRoom(roomID string) (map[string]interface{}, error) {
	var room model.PvpRoom
	if err := s.db.Where("room_id = ?", roomID).First(&room).Error; err != nil {
		return nil, errors.New("房间不存在")
	}

	// 获取用户信息
	var creator, joiner model.User
	s.db.First(&creator, room.CreatorID)
	if room.JoinerID != nil {
		s.db.First(&joiner, *room.JoinerID)
	}

	return map[string]interface{}{
		"room_id":    room.RoomID,
		"creator_id": room.CreatorID,
		"joiner_id":  room.JoinerID,
		"status":     room.Status,
		"creator": map[string]interface{}{
			"id":       creator.ID,
			"nickname": creator.Nickname,
			"level":    creator.Level,
			"power":    creator.Power,
		},
		"joiner": func() map[string]interface{} {
			if room.JoinerID != nil {
				return map[string]interface{}{
					"id":       joiner.ID,
					"nickname": joiner.Nickname,
					"level":    joiner.Level,
					"power":    joiner.Power,
				}
			}
			return nil
		}(),
	}, nil
}

// CloseRoom 关闭房间
func (s *PvpService) CloseRoom(userID uint, roomID string) error {
	var room model.PvpRoom
	if err := s.db.Where("room_id = ?", roomID).First(&room).Error; err != nil {
		return errors.New("房间不存在")
	}

	// 检查权限
	if room.CreatorID != userID {
		return errors.New("只有房主可以关闭房间")
	}

	// 删除房间
	return s.db.Delete(&room).Error
}

// StartPvpBattle 开始PVP战斗
func (s *PvpService) StartPvpBattle(userID uint, roomID string) (map[string]interface{}, error) {
	var room model.PvpRoom
	if err := s.db.Where("room_id = ?", roomID).First(&room).Error; err != nil {
		return nil, errors.New("房间不存在")
	}

	// 检查权限
	if room.CreatorID != userID {
		return nil, errors.New("只有房主可以开始战斗")
	}

	// 检查房间状态
	if room.Status != "ready" {
		return nil, errors.New("房间状态不正确")
	}

	// 获取用户数据
	var creator, joiner model.User
	s.db.First(&creator, room.CreatorID)
	s.db.First(&joiner, *room.JoinerID)

	// 生成战斗数据
	battleData := generatePvpBattleData(creator, joiner)

	// 更新房间状态
	room.Status = "playing"
	room.BattleData = string(mustMarshal(battleData))
	s.db.Save(&room)

	return map[string]interface{}{
		"battle_id":   battleData["battle_id"],
		"room_id":     roomID,
		"creator":     battleData["creator"],
		"joiner":      battleData["joiner"],
		"battle_data": battleData,
	}, nil
}

// EndPvpBattle 结束PVP战斗
func (s *PvpService) EndPvpBattle(userID uint, roomID string, battleResult map[string]interface{}) (map[string]interface{}, error) {
	var room model.PvpRoom
	if err := s.db.Where("room_id = ?", roomID).First(&room).Error; err != nil {
		return nil, errors.New("房间不存在")
	}

	// 检查房间状态
	if room.Status != "playing" {
		return nil, errors.New("房间未在战斗中")
	}

	// 解析战斗结果
	result := battleResult["result"].(string)
	winnerID := uint(battleResult["winner_id"].(float64))
	loserID := uint(battleResult["loser_id"].(float64))

	// 计算奖励
	rewards := calculatePvpRewards(winnerID, loserID, result)

	// 更新用户数据
	var winner, loser model.User
	s.db.First(&winner, winnerID)
	s.db.First(&loser, loserID)

	// 应用奖励
	for _, reward := range rewards {
		switch reward["type"] {
		case "gold":
			winner.Gold += int(reward["amount"].(float64))
		case "exp":
			winner.Exp += int(reward["amount"].(float64))
		}
	}

	// 检查升级
	if winner.Exp >= getExpRequired(winner.Level) {
		winner.Level++
		winner.Exp -= getExpRequired(winner.Level - 1)
	}

	s.db.Save(&winner)
	s.db.Save(&loser)

	// 记录战斗历史
	battleRecord := model.BattleRecord{
		UserID:     winnerID,
		Type:       "pvp",
		OpponentID: &room.RoomID,
		Result:     result,
		Rewards:    string(mustMarshal(rewards)),
	}
	s.db.Create(&battleRecord)

	// 更新房间状态
	room.Status = "finished"
	s.db.Save(&room)

	return map[string]interface{}{
		"result":  result,
		"winner": map[string]interface{}{
			"id":     winner.ID,
			"level":  winner.Level,
			"exp":    winner.Exp,
			"gold":   winner.Gold,
		},
		"rewards": rewards,
	}, nil
}

// GetPvpHistory 获取PVP历史
func (s *PvpService) GetPvpHistory(userID uint) ([]map[string]interface{}, error) {
	var records []model.BattleRecord
	result := s.db.Where("user_id = ? AND type = ?", userID, "pvp").Order("created_at DESC").Limit(20).Find(&records)
	if result.Error != nil {
		return nil, result.Error
	}

	var history []map[string]interface{}
	for _, record := range records {
		historyItem := map[string]interface{}{
			"id":          record.ID,
			"type":        record.Type,
			"opponent_id": record.OpponentID,
			"result":      record.Result,
			"rewards":     record.Rewards,
			"timestamp":   record.CreatedAt,
		}
		history = append(history, historyItem)
	}

	return history, nil
}

// 辅助函数
func generateRoomID() string {
	return fmt.Sprintf("room_%s", generateRandomString(8))
}

func generatePvpBattleData(creator, joiner model.User) map[string]interface{} {
	battleID := fmt.Sprintf("pvp_battle_%s", generateRandomString(8))

	return map[string]interface{}{
		"battle_id": battleID,
		"creator": map[string]interface{}{
			"id":       creator.ID,
			"nickname": creator.Nickname,
			"level":    creator.Level,
			"power":    creator.Power,
			"hp":       100 + creator.Level*20,
			"attack":   20 + creator.Level*5,
			"defense":  10 + creator.Level*3,
			"speed":    15 + creator.Level*2,
		},
		"joiner": map[string]interface{}{
			"id":       joiner.ID,
			"nickname": joiner.Nickname,
			"level":    joiner.Level,
			"power":    joiner.Power,
			"hp":       100 + joiner.Level*20,
			"attack":   20 + joiner.Level*5,
			"defense":  10 + joiner.Level*3,
			"speed":    15 + joiner.Level*2,
		},
		"rounds": []map[string]interface{}{},
	}
}

func calculatePvpRewards(winnerID, loserID uint, result string) []map[string]interface{} {
	var rewards []map[string]interface{}

	if result == "win" {
		rewards = append(rewards, map[string]interface{}{
			"type":   "gold",
			"amount": 100,
		})
		rewards = append(rewards, map[string]interface{}{
			"type":   "exp",
			"amount": 50,
		})
	} else {
		rewards = append(rewards, map[string]interface{}{
			"type":   "exp",
			"amount": 10,
		})
	}

	return rewards
}

func getExpRequired(level int) int {
	return int(100 * pow(1.2, float64(level-1)))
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
		result[i] = charset[rand.Intn(len(charset))]
	}
	return string(result)
}

func mustMarshal(v interface{}) []byte {
	data, _ := json.Marshal(v)
	return data
}
