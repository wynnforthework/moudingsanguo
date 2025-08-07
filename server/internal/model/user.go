package model

import (
	"time"

	"gorm.io/gorm"
)

// User 用户模型
type User struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	OpenID    string         `json:"open_id" gorm:"uniqueIndex;not null"`
	Nickname  string         `json:"nickname" gorm:"not null"`
	Avatar    string         `json:"avatar"`
	Level     int            `json:"level" gorm:"default:1"`
	Exp       int            `json:"exp" gorm:"default:0"`
	Energy    int            `json:"energy" gorm:"default:100"`
	Gold      int            `json:"gold" gorm:"default:1000"`
	Grain     int            `json:"grain" gorm:"default:50"`
	Power     int            `json:"power" gorm:"default:100"`
	Troops    int            `json:"troops" gorm:"default:1000"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// UserData 用户游戏数据
type UserData struct {
	ID              uint           `json:"id" gorm:"primaryKey"`
	UserID          uint           `json:"user_id" gorm:"uniqueIndex;not null"`
	UnlockedLevels  string         `json:"unlocked_levels" gorm:"type:text"` // JSON数组
	CollectedTactics string        `json:"collected_tactics" gorm:"type:text"` // JSON数组
	BattleHistory   string         `json:"battle_history" gorm:"type:text"` // JSON数组
	CreatedAt       time.Time      `json:"created_at"`
	UpdatedAt       time.Time      `json:"updated_at"`
	DeletedAt       gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// BattleRecord 战斗记录
type BattleRecord struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	UserID    uint           `json:"user_id" gorm:"not null"`
	Type      string         `json:"type" gorm:"not null"` // pve, pvp
	LevelID   *int           `json:"level_id"`
	OpponentID *string       `json:"opponent_id"`
	Result    string         `json:"result" gorm:"not null"` // win, lose, draw
	Rewards   string         `json:"rewards" gorm:"type:text"` // JSON数组
	CreatedAt time.Time      `json:"created_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// PvpRoom PVP房间
type PvpRoom struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	RoomID      string         `json:"room_id" gorm:"uniqueIndex;not null"`
	CreatorID   uint           `json:"creator_id" gorm:"not null"`
	JoinerID    *uint          `json:"joiner_id"`
	Status      string         `json:"status" gorm:"not null"` // waiting, playing, finished
	BattleData  string         `json:"battle_data" gorm:"type:text"` // JSON
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// Level 关卡配置
type Level struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	LevelID     int            `json:"level_id" gorm:"uniqueIndex;not null"`
	Name        string         `json:"name" gorm:"not null"`
	Description string         `json:"description"`
	EnemyData   string         `json:"enemy_data" gorm:"type:text"` // JSON
	Rewards     string         `json:"rewards" gorm:"type:text"` // JSON
	Requirements string        `json:"requirements" gorm:"type:text"` // JSON
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// Tactics 锦囊
type Tactics struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	TacticsID   string         `json:"tactics_id" gorm:"uniqueIndex;not null"`
	Name        string         `json:"name" gorm:"not null"`
	Description string         `json:"description"`
	Effect      string         `json:"effect" gorm:"type:text"` // JSON
	Rarity      string         `json:"rarity" gorm:"not null"` // common, rare, epic, legendary
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// UserTactics 用户锦囊关联
type UserTactics struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	UserID    uint           `json:"user_id" gorm:"not null"`
	TacticsID string         `json:"tactics_id" gorm:"not null"`
	Quantity  int            `json:"quantity" gorm:"default:1"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// Order 订单表
type Order struct {
	ID            string     `json:"id" gorm:"uniqueIndex"`
	UserID        uint       `json:"user_id"`
	ProductID     string     `json:"product_id"`
	Quantity      int        `json:"quantity"`
	TotalPrice    float64    `json:"total_price"`
	Currency      string     `json:"currency"`
	Status        string     `json:"status"` // pending, paid, completed, failed, refunded
	PaymentMethod string     `json:"payment_method"`
	PaymentTime   *time.Time `json:"payment_time,omitempty"`
	TransactionID *string    `json:"transaction_id,omitempty"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

// Achievement 成就表
type Achievement struct {
	ID          string     `json:"id" gorm:"uniqueIndex"`
	Name        string     `json:"name"`
	Description string     `json:"description"`
	Type        string     `json:"type"` // battle, level, collection, social, daily, special
	Rarity      string     `json:"rarity"` // common, rare, epic, legendary
	Icon        string     `json:"icon"`
	Conditions  string     `json:"conditions" gorm:"type:text"` // JSON格式的条件
	Rewards     string     `json:"rewards" gorm:"type:text"`    // JSON格式的奖励
	Points      int        `json:"points"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

// UserAchievement 用户成就表
type UserAchievement struct {
	ID            string     `json:"id" gorm:"uniqueIndex"`
	UserID        uint       `json:"user_id"`
	AchievementID string     `json:"achievement_id"`
	IsCompleted   bool       `json:"is_completed"`
	CompletedAt   *time.Time `json:"completed_at,omitempty"`
	Progress      int        `json:"progress"` // 进度百分比
	Conditions    string     `json:"conditions" gorm:"type:text"` // JSON格式的当前条件状态
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

// Leaderboard 排行榜表
type Leaderboard struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	Type      string         `json:"type" gorm:"not null"` // level, battle_wins, pvp_wins, achievement_points, total_power, daily_login
	Period    string         `json:"period" gorm:"not null"` // daily, weekly, monthly, all_time
	UserID    uint           `json:"user_id" gorm:"not null"`
	Score     int            `json:"score" gorm:"not null"`
	Rank      int            `json:"rank" gorm:"not null"`
	Level     int            `json:"level" gorm:"not null"`
	Nickname  string         `json:"nickname" gorm:"not null"`
	Avatar    string         `json:"avatar"`
	Guild     string         `json:"guild"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}

// LeaderboardSnapshot 排行榜快照表
type LeaderboardSnapshot struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	Type      string         `json:"type" gorm:"not null"`
	Period    string         `json:"period" gorm:"not null"`
	Data      string         `json:"data" gorm:"type:text"` // JSON格式的排行榜数据
	CreatedAt time.Time      `json:"created_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`
}
