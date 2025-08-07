import { _decorator, Component, Node, Label, Button, ScrollView, EditBox, Toggle, Layout } from 'cc';
import { GameBalanceManager } from '../data/GameBalanceData';
import { BalanceTestTool } from '../data/BalanceTestTool';
const { ccclass, property } = _decorator;

@ccclass('BalanceManagerUI')
export class BalanceManagerUI extends Component {
    @property(ScrollView)
    configScrollView: ScrollView = null;

    @property(Node)
    testResultNode: Node = null;

    @property(Label)
    resultLabel: Label = null;

    @property(Button)
    runTestButton: Button = null;

    @property(Button)
    exportConfigButton: Button = null;

    @property(Button)
    importConfigButton: Button = null;

    @property(Button)
    resetConfigButton: Button = null;

    @property(EditBox)
    configEditBox: EditBox = null;

    private balanceManager: GameBalanceManager;
    private testTool: BalanceTestTool;
    private configNode: Node;

    onLoad() {
        this.balanceManager = GameBalanceManager.instance;
        this.testTool = new BalanceTestTool();
        this.initUI();
        this.bindEvents();
    }

    private initUI() {
        // 创建配置界面
        this.createConfigUI();
        
        // 初始化测试结果
        this.updateTestResult('点击"运行测试"开始数值平衡性检查');
    }

    private bindEvents() {
        this.runTestButton?.node.on(Button.EventType.CLICK, this.onRunTest, this);
        this.exportConfigButton?.node.on(Button.EventType.CLICK, this.onExportConfig, this);
        this.importConfigButton?.node.on(Button.EventType.CLICK, this.onImportConfig, this);
        this.resetConfigButton?.node.on(Button.EventType.CLICK, this.onResetConfig, this);
    }

    private createConfigUI() {
        const config = this.balanceManager.getConfig();
        
        // 创建基础属性配置
        this.createSection('基础属性配置', () => {
            this.createAttributeConfig('initialStats', config.baseAttributes.initialStats);
            this.createAttributeConfig('maxStats', config.baseAttributes.maxStats);
            this.createAttributeConfig('powerWeights', config.baseAttributes.powerWeights);
        });

        // 创建等级成长配置
        this.createSection('等级成长配置', () => {
            this.createAttributeConfig('statGains', config.levelGrowth.statGains);
            this.createNumberInput('maxLevel', config.levelGrowth.maxLevel, '最大等级');
        });

        // 创建战斗公式配置
        this.createSection('战斗公式配置', () => {
            this.createNumberInput('minDamage', config.battleFormulas.baseDamage.minDamage, '最小伤害');
            this.createNumberInput('attackWeight', config.battleFormulas.baseDamage.attackWeight, '攻击权重');
            this.createNumberInput('defenseWeight', config.battleFormulas.baseDamage.defenseWeight, '防御权重');
        });

        // 创建锦囊效果配置
        this.createSection('锦囊效果配置', () => {
            this.createAttributeConfig('effectMultipliers', config.tacticsEffects.effectMultipliers);
            this.createAttributeConfig('rarityMultipliers', config.tacticsEffects.rarityMultipliers);
        });

        // 创建关卡难度配置
        this.createSection('关卡难度配置', () => {
            this.createAttributeConfig('difficultyMultipliers', config.levelDifficulty.difficultyMultipliers);
            this.createAttributeConfig('enemyStatGrowth', config.levelDifficulty.enemyStatGrowth);
        });

        // 创建奖励配置
        this.createSection('奖励配置', () => {
            this.createAttributeConfig('baseRewards', config.rewards.baseRewards);
            this.createAttributeConfig('rewardGrowth', config.rewards.rewardGrowth);
            this.createAttributeConfig('tacticsDropRates', config.rewards.tacticsDropRates);
        });

        // 创建经济系统配置
        this.createSection('经济系统配置', () => {
            this.createNumberInput('maxEnergy', config.economy.energy.maxEnergy, '最大体力');
            this.createNumberInput('recoveryTime', config.economy.energy.recoveryTime, '恢复时间(秒)');
            this.createNumberInput('maxGrain', config.economy.grain.maxGrain, '最大粮草');
            this.createNumberInput('battleCost', config.economy.grain.battleCost, '战斗消耗');
        });
    }

    private createSection(title: string, contentCreator: () => void) {
        const sectionNode = new Node(title);
        sectionNode.setParent(this.configScrollView.content);
        
        const titleLabel = new Node('Title');
        titleLabel.setParent(sectionNode);
        const titleComp = titleLabel.addComponent(Label);
        titleComp.string = title;
        titleComp.fontSize = 20;
        titleComp.color.fromHEX('#FFD700');
        
        const contentNode = new Node('Content');
        contentNode.setParent(sectionNode);
        
        contentCreator();
    }

    private createAttributeConfig(key: string, attributes: any) {
        const configNode = new Node(key);
        configNode.setParent(this.configScrollView.content);
        
        Object.keys(attributes).forEach(attrKey => {
            const inputNode = new Node(attrKey);
            inputNode.setParent(configNode);
            
            const label = inputNode.addComponent(Label);
            label.string = `${key}.${attrKey}:`;
            label.fontSize = 14;
            
            const editBox = inputNode.addComponent(EditBox);
            editBox.string = attributes[attrKey].toString();
            editBox.fontSize = 14;
            
            // 绑定值变化事件
            editBox.node.on(EditBox.EventType.TEXT_CHANGED, (editBox: EditBox) => {
                const value = parseFloat(editBox.string);
                if (!isNaN(value)) {
                    this.updateConfigValue(key, attrKey, value);
                }
            });
        });
    }

    private createNumberInput(key: string, value: number, label: string) {
        const inputNode = new Node(key);
        inputNode.setParent(this.configScrollView.content);
        
        const labelComp = inputNode.addComponent(Label);
        labelComp.string = `${label}:`;
        labelComp.fontSize = 14;
        
        const editBox = inputNode.addComponent(EditBox);
        editBox.string = value.toString();
        editBox.fontSize = 14;
        
        editBox.node.on(EditBox.EventType.TEXT_CHANGED, (editBox: EditBox) => {
            const newValue = parseFloat(editBox.string);
            if (!isNaN(newValue)) {
                this.updateConfigValue('', key, newValue);
            }
        });
    }

    private updateConfigValue(section: string, key: string, value: number) {
        const config = this.balanceManager.getConfig();
        
        if (section) {
            config[section][key] = value;
        } else {
            config[key] = value;
        }
        
        console.log(`更新配置: ${section}.${key} = ${value}`);
    }

    private onRunTest() {
        this.updateTestResult('正在运行测试...');
        
        // 异步运行测试
        setTimeout(() => {
            const report = this.testTool.generateBalanceReport();
            this.updateTestResult(report);
        }, 100);
    }

    private onExportConfig() {
        const configJson = this.balanceManager.exportConfig();
        this.configEditBox.string = configJson;
        
        // 复制到剪贴板
        if (navigator.clipboard) {
            navigator.clipboard.writeText(configJson);
        }
        
        this.updateTestResult('配置已导出到文本框，并复制到剪贴板');
    }

    private onImportConfig() {
        const configJson = this.configEditBox.string;
        if (configJson) {
            const success = this.balanceManager.importConfig(configJson);
            if (success) {
                this.updateTestResult('配置导入成功');
                // 重新创建UI
                this.recreateConfigUI();
            } else {
                this.updateTestResult('配置导入失败，请检查JSON格式');
            }
        } else {
            this.updateTestResult('请先输入配置JSON');
        }
    }

    private onResetConfig() {
        // 重置为默认配置
        this.balanceManager = new GameBalanceManager();
        this.updateTestResult('配置已重置为默认值');
        this.recreateConfigUI();
    }

    private recreateConfigUI() {
        // 清除现有配置UI
        this.configScrollView.content.removeAllChildren();
        
        // 重新创建配置UI
        this.createConfigUI();
    }

    private updateTestResult(message: string) {
        if (this.resultLabel) {
            this.resultLabel.string = message;
        }
        
        if (this.testResultNode) {
            this.testResultNode.active = true;
        }
    }

    // 性能测试
    public runPerformanceTest() {
        const result = this.testTool.runPerformanceTest();
        const report = `
=== 性能测试报告 ===

总测试时间: ${result.totalTime}ms
测试次数: ${result.iterations}

属性计算:
- 总时间: ${result.attributeTime}ms
- 平均时间: ${result.averageAttributeTime.toFixed(3)}ms

战力计算:
- 总时间: ${result.powerTime}ms
- 平均时间: ${result.averagePowerTime.toFixed(3)}ms

战斗计算:
- 总时间: ${result.battleTime}ms
- 平均时间: ${result.averageBattleTime.toFixed(3)}ms

性能评估: ${this.evaluatePerformance(result)}
        `;
        
        this.updateTestResult(report);
    }

    private evaluatePerformance(result: any): string {
        const avgTime = (result.averageAttributeTime + result.averagePowerTime + result.averageBattleTime) / 3;
        
        if (avgTime < 0.1) {
            return '优秀 - 计算性能良好';
        } else if (avgTime < 0.5) {
            return '良好 - 计算性能可接受';
        } else if (avgTime < 1.0) {
            return '一般 - 计算性能需要优化';
        } else {
            return '较差 - 计算性能需要大幅优化';
        }
    }

    // 生成数值预览
    public generateValuePreview() {
        const config = this.balanceManager.getConfig();
        let preview = '=== 数值预览 ===\n\n';
        
        // 等级属性预览
        preview += '等级属性预览:\n';
        for (let level = 1; level <= 20; level += 5) {
            const stats = this.balanceManager.calculateLevelStats(level);
            const power = this.balanceManager.calculatePower(stats);
            preview += `等级${level}: HP=${stats.hp}, 攻击=${stats.attack}, 防御=${stats.defense}, 战力=${power}\n`;
        }
        
        // 战斗伤害预览
        preview += '\n战斗伤害预览:\n';
        const testCases = [
            { attacker: { attack: 50, defense: 0 }, defender: { attack: 0, defense: 20 } },
            { attacker: { attack: 100, defense: 0 }, defender: { attack: 0, defense: 50 } },
            { attacker: { attack: 200, defense: 0 }, defender: { attack: 0, defense: 100 } }
        ];
        
        testCases.forEach((testCase, index) => {
            const damage = this.balanceManager.calculateDamage(testCase.attacker, testCase.defender);
            preview += `测试${index + 1}: 攻击${testCase.attacker.attack} vs 防御${testCase.defender.defense} = 伤害${damage}\n`;
        });
        
        // 锦囊效果预览
        preview += '\n锦囊效果预览:\n';
        const tactics = this.testTool['tacticsManager'].getAllTactics();
        tactics.slice(0, 3).forEach(tacticsItem => {
            const effect = this.balanceManager.calculateTacticsEffect(tacticsItem, 10);
            preview += `${tacticsItem.name}: ${effect.type} ${effect.value} (${effect.duration}回合)\n`;
        });
        
        this.updateTestResult(preview);
    }
}
