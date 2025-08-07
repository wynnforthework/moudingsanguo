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
