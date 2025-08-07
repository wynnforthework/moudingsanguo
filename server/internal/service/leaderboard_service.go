package service

import (
	"encoding/json"
	"fmt"
	"moudingsanguo-server/internal/model"
	"sort"
	"time"

	"github.com/go-redis/redis/v8"
	"gorm.io/gorm"
)

type LeaderboardService struct {
	db    *gorm.DB
	redis *redis.Client
}

func NewLeaderboardService(db *gorm.DB, redis *redis.Client) *LeaderboardService {
	return &LeaderboardService{
		db:    db,
		redis: redis,
	}
}

// LeaderboardEntry 排行榜条目
type LeaderboardEntry struct {
	Rank       int    `json:"rank"`
	UserID     string `json:"user_id"`
	Nickname   string `json:"nickname"`
	Avatar     string `json:"avatar"`
	Score      int    `json:"score"`
	Level      int    `json:"level"`
	Guild      string `json:"guild,omitempty"`
	LastUpdate int64  `json:"last_update"`
}

// LeaderboardData 排行榜数据
type LeaderboardData struct {
	Type       string             `json:"type"`
	Period     string             `json:"period"`
	Entries    []LeaderboardEntry `json:"entries"`
	TotalCount int                `json:"total_count"`
	MyRank     *int               `json:"my_rank,omitempty"`
	MyScore    *int               `json:"my_score,omitempty"`
	LastUpdate int64              `json:"last_update"`
}

// LeaderboardStatistics 排行榜统计
type LeaderboardStatistics struct {
	TotalUsers     int     `json:"total_users"`
	ActiveUsers    int     `json:"active_users"`
	AverageScore   float64 `json:"average_score"`
	TopScore       int     `json:"top_score"`
	LastUpdateTime int64   `json:"last_update_time"`
}

// GetLeaderboard 获取排行榜
func (s *LeaderboardService) GetLeaderboard(leaderboardType, period string, userID uint) (*LeaderboardData, error) {
	// 尝试从Redis缓存获取
	cacheKey := fmt.Sprintf("leaderboard:%s:%s", leaderboardType, period)
	cachedData, err := s.redis.Get(ctx, cacheKey).Result()
	if err == nil {
		var data LeaderboardData
		if err := json.Unmarshal([]byte(cachedData), &data); err == nil {
			// 添加用户排名信息
			s.addUserRankInfo(&data, userID)
			return &data, nil
		}
	}

	// 从数据库获取
	var leaderboards []model.Leaderboard
	if err := s.db.Where("type = ? AND period = ?", leaderboardType, period).
		Order("rank ASC").
		Limit(100).
		Find(&leaderboards).Error; err != nil {
		return nil, err
	}

	// 转换为前端格式
	entries := make([]LeaderboardEntry, 0, len(leaderboards))
	for _, lb := range leaderboards {
		entries = append(entries, LeaderboardEntry{
			Rank:       lb.Rank,
			UserID:     fmt.Sprintf("%d", lb.UserID),
			Nickname:   lb.Nickname,
			Avatar:     lb.Avatar,
			Score:      lb.Score,
			Level:      lb.Level,
			Guild:      lb.Guild,
			LastUpdate: lb.UpdatedAt.Unix(),
		})
	}

	data := &LeaderboardData{
		Type:       leaderboardType,
		Period:     period,
		Entries:    entries,
		TotalCount: len(entries),
		LastUpdate: time.Now().Unix(),
	}

	// 添加用户排名信息
	s.addUserRankInfo(data, userID)

	// 缓存到Redis
	if jsonData, err := json.Marshal(data); err == nil {
		s.redis.Set(ctx, cacheKey, jsonData, time.Hour)
	}

	return data, nil
}

// UpdateUserScore 更新用户分数
func (s *LeaderboardService) UpdateUserScore(userID uint, leaderboardType, period string, score int) error {
	// 获取用户信息
	var user model.User
	if err := s.db.Where("id = ?", userID).First(&user).Error; err != nil {
		return err
	}

	// 查找或创建排行榜记录
	var leaderboard model.Leaderboard
	err := s.db.Where("user_id = ? AND type = ? AND period = ?", userID, leaderboardType, period).
		First(&leaderboard).Error

	if err != nil {
		if err == gorm.ErrRecordNotFound {
			// 创建新记录
			leaderboard = model.Leaderboard{
				UserID:   userID,
				Type:     leaderboardType,
				Period:   period,
				Score:    score,
				Level:    user.Level,
				Nickname: user.Nickname,
				Avatar:   user.Avatar,
			}
		} else {
			return err
		}
	} else {
		// 更新现有记录
		leaderboard.Score = score
		leaderboard.Level = user.Level
		leaderboard.Nickname = user.Nickname
		leaderboard.Avatar = user.Avatar
	}

	// 保存记录
	if leaderboard.ID == 0 {
		if err := s.db.Create(&leaderboard).Error; err != nil {
			return err
		}
	} else {
		if err := s.db.Save(&leaderboard).Error; err != nil {
			return err
		}
	}

	// 重新计算排名
	return s.recalculateRanks(leaderboardType, period)
}

// RecalculateRanks 重新计算排名
func (s *LeaderboardService) recalculateRanks(leaderboardType, period string) error {
	var leaderboards []model.Leaderboard
	if err := s.db.Where("type = ? AND period = ?", leaderboardType, period).
		Order("score DESC").
		Find(&leaderboards).Error; err != nil {
		return err
	}

	// 计算排名
	for i, lb := range leaderboards {
		rank := i + 1
		if err := s.db.Model(&model.Leaderboard{}).
			Where("id = ?", lb.ID).
			Update("rank", rank).Error; err != nil {
			return err
		}
	}

	// 清除缓存
	cacheKey := fmt.Sprintf("leaderboard:%s:%s", leaderboardType, period)
	s.redis.Del(ctx, cacheKey)

	return nil
}

// GetUserRank 获取用户排名
func (s *LeaderboardService) GetUserRank(userID uint, leaderboardType, period string) (int, int, error) {
	var leaderboard model.Leaderboard
	err := s.db.Where("user_id = ? AND type = ? AND period = ?", userID, leaderboardType, period).
		First(&leaderboard).Error

	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return 0, 0, nil
		}
		return 0, 0, err
	}

	return leaderboard.Rank, leaderboard.Score, nil
}

// GetLeaderboardStatistics 获取排行榜统计
func (s *LeaderboardService) GetLeaderboardStatistics() (*LeaderboardStatistics, error) {
	var totalUsers int64
	if err := s.db.Model(&model.User{}).Count(&totalUsers).Error; err != nil {
		return nil, err
	}

	var activeUsers int64
	if err := s.db.Model(&model.User{}).
		Where("updated_at >= ?", time.Now().AddDate(0, 0, -7)).
		Count(&activeUsers).Error; err != nil {
		return nil, err
	}

	var topScore int
	if err := s.db.Model(&model.Leaderboard{}).
		Select("COALESCE(MAX(score), 0)").
		Scan(&topScore).Error; err != nil {
		return nil, err
	}

	var averageScore float64
	if err := s.db.Model(&model.Leaderboard{}).
		Select("COALESCE(AVG(score), 0)").
		Scan(&averageScore).Error; err != nil {
		return nil, err
	}

	return &LeaderboardStatistics{
		TotalUsers:     int(totalUsers),
		ActiveUsers:    int(activeUsers),
		AverageScore:   averageScore,
		TopScore:       topScore,
		LastUpdateTime: time.Now().Unix(),
	}, nil
}

// GetLeaderboardByType 按类型获取排行榜
func (s *LeaderboardService) GetLeaderboardByType(leaderboardType string, userID uint) ([]*LeaderboardData, error) {
	periods := []string{"daily", "weekly", "monthly", "all_time"}
	var results []*LeaderboardData

	for _, period := range periods {
		data, err := s.GetLeaderboard(leaderboardType, period, userID)
		if err != nil {
			continue
		}
		results = append(results, data)
	}

	return results, nil
}

// GetLeaderboardByPeriod 按周期获取排行榜
func (s *LeaderboardService) GetLeaderboardByPeriod(period string, userID uint) ([]*LeaderboardData, error) {
	types := []string{"level", "battle_wins", "pvp_wins", "achievement_points", "total_power", "daily_login"}
	var results []*LeaderboardData

	for _, leaderboardType := range types {
		data, err := s.GetLeaderboard(leaderboardType, period, userID)
		if err != nil {
			continue
		}
		results = append(results, data)
	}

	return results, nil
}

// BatchUpdateScores 批量更新分数
func (s *LeaderboardService) BatchUpdateScores(updates []struct {
	UserID          uint   `json:"user_id"`
	LeaderboardType string `json:"leaderboard_type"`
	Period          string `json:"period"`
	Score           int    `json:"score"`
}) error {
	for _, update := range updates {
		if err := s.UpdateUserScore(update.UserID, update.LeaderboardType, update.Period, update.Score); err != nil {
			return err
		}
	}
	return nil
}

// CreateLeaderboardSnapshot 创建排行榜快照
func (s *LeaderboardService) CreateLeaderboardSnapshot(leaderboardType, period string) error {
	data, err := s.GetLeaderboard(leaderboardType, period, 0)
	if err != nil {
		return err
	}

	jsonData, err := json.Marshal(data)
	if err != nil {
		return err
	}

	snapshot := model.LeaderboardSnapshot{
		Type:   leaderboardType,
		Period: period,
		Data:   string(jsonData),
	}

	return s.db.Create(&snapshot).Error
}

// GetLeaderboardHistory 获取排行榜历史
func (s *LeaderboardService) GetLeaderboardHistory(leaderboardType, period string, limit int) ([]*LeaderboardData, error) {
	var snapshots []model.LeaderboardSnapshot
	if err := s.db.Where("type = ? AND period = ?", leaderboardType, period).
		Order("created_at DESC").
		Limit(limit).
		Find(&snapshots).Error; err != nil {
		return nil, err
	}

	var results []*LeaderboardData
	for _, snapshot := range snapshots {
		var data LeaderboardData
		if err := json.Unmarshal([]byte(snapshot.Data), &data); err == nil {
			results = append(results, &data)
		}
	}

	return results, nil
}

// 辅助方法
func (s *LeaderboardService) addUserRankInfo(data *LeaderboardData, userID uint) {
	if userID == 0 {
		return
	}

	rank, score, err := s.GetUserRank(userID, data.Type, data.Period)
	if err != nil {
		return
	}

	if rank > 0 {
		data.MyRank = &rank
		data.MyScore = &score
	}
}

// 定期清理过期数据
func (s *LeaderboardService) CleanupExpiredData() error {
	// 清理30天前的快照数据
	expireDate := time.Now().AddDate(0, 0, -30)
	return s.db.Where("created_at < ?", expireDate).Delete(&model.LeaderboardSnapshot{}).Error
}
