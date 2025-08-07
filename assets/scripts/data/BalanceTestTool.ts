import { GameBalanceManager } from './GameBalanceData';
import { AttributeCalculator } from './AttributeSystem';
import { TacticsManager } from './TacticsData';
import { LevelManager } from './LevelData';

// 数值平衡测试工具
export class BalanceTestTool {
    private balanceManager: GameBalanceManager;
    private tacticsManager: TacticsManager;
    private levelManager: LevelManager;

    constructor() {
        this.balanceManager = GameBalanceManager.instance;
        this.tacticsManager = TacticsManager.instance;
        this.levelManager = LevelManager.instance;
    }

    // 运行所有平衡性测试
    public runAllTests(): BalanceTestResult {
        const result: BalanceTestResult = {
            passed: true,
            tests: [],
            issues: []
        };

        // 验证配置
        const configIssues = this.balanceManager.validateBalance();
        if (configIssues.length > 0) {
            result.passed = false;
            result.issues.push(...configIssues);
        }

        // 测试属性成长
        const attributeTest = this.testAttributeGrowth();
        result.tests.push(attributeTest);
        if (!attributeTest.passed) {
            result.passed = false;
            result.issues.push(...attributeTest.issues);
        }

        // 测试战力计算
        const powerTest = this.testPowerCalculation();
        result.tests.push(powerTest);
        if (!powerTest.passed) {
            result.passed = false;
            result.issues.push(...powerTest.issues);
        }

        // 测试战斗公式
        const battleTest = this.testBattleFormulas();
        result.tests.push(battleTest);
        if (!battleTest.passed) {
            result.passed = false;
            result.issues.push(...battleTest.issues);
        }

        // 测试锦囊效果
        const tacticsTest = this.testTacticsEffects();
        result.tests.push(tacticsTest);
        if (!tacticsTest.passed) {
            result.passed = false;
            result.issues.push(...tacticsTest.issues);
        }

        // 测试关卡平衡
        const levelTest = this.testLevelBalance();
        result.tests.push(levelTest);
        if (!levelTest.passed) {
            result.passed = false;
            result.issues.push(...levelTest.issues);
        }

        return result;
    }

    // 测试属性成长
    private testAttributeGrowth(): BalanceTest {
        const test: BalanceTest = {
            name: '属性成长测试',
            passed: true,
            issues: [],
            data: {}
        };

        const config = this.balanceManager.getConfig();
        const { maxStats, statGains } = config.baseAttributes;

        // 测试等级1-100的属性成长
        for (let level = 1; level <= 100; level += 10) {
            const stats = this.balanceManager.calculateLevelStats(level);
            
            // 检查属性是否超过上限
            Object.keys(stats).forEach(key => {
                if (stats[key] > maxStats[key]) {
                    test.passed = false;
                    test.issues.push(`等级${level}的${key}属性(${stats[key]})超过上限(${maxStats[key]})`);
                }
            });

            // 检查属性是否合理增长
            if (level > 1) {
                const prevStats = this.balanceManager.calculateLevelStats(level - 1);
                Object.keys(stats).forEach(key => {
                    const growth = stats[key] - prevStats[key];
                    const expectedGrowth = statGains[key];
                    
                    if (Math.abs(growth - expectedGrowth) > 0.01) {
                        test.passed = false;
                        test.issues.push(`等级${level}的${key}属性增长异常: 实际${growth}, 期望${expectedGrowth}`);
                    }
                });
            }

            test.data[`level_${level}`] = stats;
        }

        return test;
    }

    // 测试战力计算
    private testPowerCalculation(): BalanceTest {
        const test: BalanceTest = {
            name: '战力计算测试',
            passed: true,
            issues: [],
            data: {}
        };

        // 测试不同等级的战力
        for (let level = 1; level <= 50; level += 5) {
            const stats = this.balanceManager.calculateLevelStats(level);
            const power = this.balanceManager.calculatePower(stats);
            
            // 检查战力是否合理
            if (power <= 0) {
                test.passed = false;
                test.issues.push(`等级${level}的战力为0或负数: ${power}`);
            }

            // 检查战力增长是否合理
            if (level > 1) {
                const prevStats = this.balanceManager.calculateLevelStats(level - 1);
                const prevPower = this.balanceManager.calculatePower(prevStats);
                
                if (power <= prevPower) {
                    test.passed = false;
                    test.issues.push(`等级${level}的战力没有增长: ${prevPower} -> ${power}`);
                }
            }

            test.data[`level_${level}`] = { stats, power };
        }

        return test;
    }

    // 测试战斗公式
    private testBattleFormulas(): BalanceTest {
        const test: BalanceTest = {
            name: '战斗公式测试',
            passed: true,
            issues: [],
            data: {}
        };

        const config = this.balanceManager.getConfig();
        const { baseDamage } = config.battleFormulas;

        // 测试不同属性组合的伤害
        const testCases = [
            { attacker: { attack: 50, defense: 0 }, defender: { attack: 0, defense: 20 } },
            { attacker: { attack: 100, defense: 0 }, defender: { attack: 0, defense: 50 } },
            { attacker: { attack: 200, defense: 0 }, defender: { attack: 0, defense: 100 } },
            { attacker: { attack: 50, defense: 0 }, defender: { attack: 0, defense: 60 } }, // 高防御
            { attacker: { attack: 30, defense: 0 }, defender: { attack: 0, defense: 40 } }, // 低攻击
        ];

        testCases.forEach((testCase, index) => {
            const damage = this.balanceManager.calculateDamage(testCase.attacker, testCase.defender);
            
            // 检查最小伤害
            if (damage < baseDamage.minDamage) {
                test.passed = false;
                test.issues.push(`测试用例${index + 1}的伤害(${damage})低于最小伤害(${baseDamage.minDamage})`);
            }

            // 检查伤害合理性
            if (damage <= 0) {
                test.passed = false;
                test.issues.push(`测试用例${index + 1}的伤害为0或负数: ${damage}`);
            }

            test.data[`case_${index + 1}`] = { ...testCase, damage };
        });

        return test;
    }

    // 测试锦囊效果
    private testTacticsEffects(): BalanceTest {
        const test: BalanceTest = {
            name: '锦囊效果测试',
            passed: true,
            issues: [],
            data: {}
        };

        const tactics = this.tacticsManager.getAllTactics();
        const config = this.balanceManager.getConfig();
        const { durationLimits } = config.tacticsEffects;

        tactics.forEach(tacticsItem => {
            const effect = this.balanceManager.calculateTacticsEffect(tacticsItem, 10);
            
            // 检查效果持续时间
            if (effect.duration < durationLimits.min || effect.duration > durationLimits.max) {
                test.passed = false;
                test.issues.push(`锦囊${tacticsItem.name}的持续时间(${effect.duration})超出范围[${durationLimits.min}, ${durationLimits.max}]`);
            }

            // 检查效果值
            if (effect.value === 0 && effect.type !== 'status') {
                test.passed = false;
                test.issues.push(`锦囊${tacticsItem.name}的效果值为0`);
            }

            test.data[tacticsItem.id] = { tactics: tacticsItem, effect };
        });

        return test;
    }

    // 测试关卡平衡
    private testLevelBalance(): BalanceTest {
        const test: BalanceTest = {
            name: '关卡平衡测试',
            passed: true,
            issues: [],
            data: {}
        };

        const levels = this.levelManager.getAllLevels();
        const config = this.balanceManager.getConfig();

        levels.forEach(level => {
            // 检查关卡要求
            if (level.requiredLevel <= 0) {
                test.passed = false;
                test.issues.push(`关卡${level.id}的等级要求错误: ${level.requiredLevel}`);
            }

            if (level.requiredPower <= 0) {
                test.passed = false;
                test.issues.push(`关卡${level.id}的战力要求错误: ${level.requiredPower}`);
            }

            // 检查敌人属性
            level.enemies.forEach(enemy => {
                if (enemy.hp <= 0 || enemy.attack <= 0) {
                    test.passed = false;
                    test.issues.push(`关卡${level.id}的敌人${enemy.name}属性错误: HP=${enemy.hp}, 攻击=${enemy.attack}`);
                }
            });

            // 检查奖励
            level.rewards.forEach(reward => {
                if (reward.amount <= 0) {
                    test.passed = false;
                    test.issues.push(`关卡${level.id}的奖励数量错误: ${reward.type}=${reward.amount}`);
                }

                if (reward.probability < 0 || reward.probability > 1) {
                    test.passed = false;
                    test.issues.push(`关卡${level.id}的奖励概率错误: ${reward.type}=${reward.probability}`);
                }
            });

            test.data[`level_${level.id}`] = {
                requirements: { level: level.requiredLevel, power: level.requiredPower },
                enemies: level.enemies.length,
                rewards: level.rewards.length
            };
        });

        return test;
    }

    // 生成平衡性报告
    public generateBalanceReport(): string {
        const result = this.runAllTests();
        let report = '=== 游戏数值平衡性报告 ===\n\n';

        if (result.passed) {
            report += '✅ 所有测试通过！游戏数值平衡性良好。\n\n';
        } else {
            report += '❌ 发现平衡性问题，需要调整：\n\n';
            result.issues.forEach(issue => {
                report += `• ${issue}\n`;
            });
            report += '\n';
        }

        // 详细测试结果
        result.tests.forEach(test => {
            report += `## ${test.name}\n`;
            if (test.passed) {
                report += '✅ 通过\n';
            } else {
                report += '❌ 失败\n';
                test.issues.forEach(issue => {
                    report += `  - ${issue}\n`;
                });
            }
            report += '\n';
        });

        return report;
    }

    // 性能测试
    public runPerformanceTest(): PerformanceTestResult {
        const startTime = Date.now();
        const iterations = 1000;

        // 测试属性计算性能
        const attributeStart = Date.now();
        for (let i = 0; i < iterations; i++) {
            this.balanceManager.calculateLevelStats(Math.floor(Math.random() * 100) + 1);
        }
        const attributeTime = Date.now() - attributeStart;

        // 测试战力计算性能
        const powerStart = Date.now();
        for (let i = 0; i < iterations; i++) {
            const stats = this.balanceManager.calculateLevelStats(Math.floor(Math.random() * 100) + 1);
            this.balanceManager.calculatePower(stats);
        }
        const powerTime = Date.now() - powerStart;

        // 测试战斗计算性能
        const battleStart = Date.now();
        for (let i = 0; i < iterations; i++) {
            const attacker = { attack: Math.random() * 200 + 50, defense: Math.random() * 100 + 20 };
            const defender = { attack: Math.random() * 100 + 20, defense: Math.random() * 150 + 30 };
            this.balanceManager.calculateDamage(attacker, defender);
        }
        const battleTime = Date.now() - battleStart;

        return {
            totalTime: Date.now() - startTime,
            iterations,
            attributeTime,
            powerTime,
            battleTime,
            averageAttributeTime: attributeTime / iterations,
            averagePowerTime: powerTime / iterations,
            averageBattleTime: battleTime / iterations
        };
    }
}

// 测试结果接口
export interface BalanceTestResult {
    passed: boolean;
    tests: BalanceTest[];
    issues: string[];
}

export interface BalanceTest {
    name: string;
    passed: boolean;
    issues: string[];
    data: any;
}

export interface PerformanceTestResult {
    totalTime: number;
    iterations: number;
    attributeTime: number;
    powerTime: number;
    battleTime: number;
    averageAttributeTime: number;
    averagePowerTime: number;
    averageBattleTime: number;
}
