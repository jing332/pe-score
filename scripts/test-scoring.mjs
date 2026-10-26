import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  root: process.cwd(),
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
})

let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
    passed += 1
    console.log(`  ✓ ${name}`)
  } catch (error) {
    failed += 1
    console.error(`  ✗ ${name}`)
    console.error(error)
  }
}

try {
  const scoring = await server.ssrLoadModule('/src/lib/pe/scoring.ts')
  const standards = await server.ssrLoadModule('/src/lib/pe/standards.ts')
  const format = await server.ssrLoadModule('/src/lib/pe/format.ts')

  const profiles = ['male-lower', 'male-upper', 'female-lower', 'female-upper']
  const profileOf = (gender, year) => ({ gender, year })
  const sampleProfile = profileOf('male', 2)

  console.log('\n[数据完整性]')
  test('七项权重合计 100', () => {
    const total = Object.values(standards.WEIGHTS).reduce((sum, weight) => sum + weight, 0)
    assert.equal(total, 100)
  })

  test('四个 profile 的评分表都有 100 和 10 分档', () => {
    for (const key of standards.SCORED_ITEM_KEYS) {
      for (const profile of profiles) {
        const rows = standards.ITEM_STANDARDS[key].rows[profile]
        assert.ok(rows.some(row => row.score === 100), `${key}/${profile} missing 100`)
        assert.ok(rows.some(row => row.score === 10), `${key}/${profile} missing 10`)
      }
    }
  })

  test('评分表分数递减、阈值单调', () => {
    for (const key of standards.SCORED_ITEM_KEYS) {
      const direction = standards.ITEM_STANDARDS[key].direction
      for (const profile of profiles) {
        const rows = standards.ITEM_STANDARDS[key].rows[profile]
        for (let index = 0; index < rows.length; index += 1) {
          if (index > 0) {
            assert.ok(rows[index].score < rows[index - 1].score, `${key}/${profile} score order`)
            if (direction === 'higher') {
              assert.ok(rows[index].threshold < rows[index - 1].threshold, `${key}/${profile} threshold order`)
            } else {
              assert.ok(rows[index].threshold > rows[index - 1].threshold, `${key}/${profile} threshold order`)
            }
          }
        }
      }
    }
  })

  test('附加分表每项 1–10 分且阈值递增', () => {
    for (const key of ['strength', 'endurance']) {
      for (const profile of profiles) {
        const rules = standards.BONUS_RULES[key][profile]
        assert.equal(rules.length, 10)
        rules.forEach((rule, index) => {
          assert.equal(rule.bonus, index + 1)
          if (index > 0) assert.ok(rule.value > rules[index - 1].value)
        })
      }
    }
  })

  console.log('\n[查表]')
  test('每个官方阈值都能命中对应分数', () => {
    for (const key of standards.SCORED_ITEM_KEYS) {
      for (const profile of profiles) {
        for (const row of standards.ITEM_STANDARDS[key].rows[profile]) {
          assert.equal(
            scoring.lookupScore(key, row.threshold, profile),
            row.score,
            `${key}/${profile}/${row.threshold} → ${row.score}`,
          )
        }
      }
    }
  })

  test('介于两档之间就低取档', () => {
    assert.equal(scoring.lookupScore('sprint50', 7.2, 'male-lower'), 78)
    assert.equal(scoring.lookupScore('sprint50', 7.4, 'male-lower'), 76)
    assert.equal(scoring.lookupScore('vitalCapacity', 4199, 'male-lower'), 78)
    assert.equal(scoring.lookupScore('vitalCapacity', 4300, 'male-lower'), 80)
    assert.equal(scoring.lookupScore('endurance', 245, 'male-lower'), 70)
  })

  test('低于最低档按 0 分', () => {
    assert.equal(scoring.lookupScore('sprint50', 10.2, 'male-lower'), 0)
    assert.equal(scoring.lookupScore('standingLongJump', 182, 'male-lower'), 0)
    assert.equal(scoring.lookupScore('endurance', 400, 'male-lower'), 0)
  })

  console.log('\n[BMI 与等级]')
  test('BMI 计算与正常档', () => {
    const bmi = scoring.calculateBmi(175, 68)
    assert.equal(bmi, 22.2)
    assert.equal(scoring.getBmiCategory('male', bmi)?.score, 100)
  })

  test('BMI 边界按 1 位小数分档', () => {
    assert.equal(scoring.calculateBmi(170, 69.23), 24)
    assert.equal(scoring.getBmiCategory('male', 23.95)?.label, '超重')
    assert.equal(scoring.getBmiCategory('male', 23.9)?.score, 100)
    assert.equal(scoring.getBmiCategory('female', 17.1)?.score, 80)
    assert.equal(scoring.getBmiCategory('female', 17.2)?.score, 100)
  })

  test('等级边界按四舍五入后的总分', () => {
    assert.equal(scoring.gradeForScore(59.9), 'fail')
    assert.equal(scoring.gradeForScore(59.95), 'pass')
    assert.equal(scoring.gradeForScore(79.95), 'good')
    assert.equal(scoring.gradeForScore(89.95), 'excellent')
    assert.equal(scoring.gradeForScore(120), 'excellent')
  })

  console.log('\n[附加分]')
  test('男生引体向上加分', () => {
    assert.equal(scoring.getBonusScore('strength', 19, 100, 'male-lower'), 0)
    assert.equal(scoring.getBonusScore('strength', 20, 100, 'male-lower'), 1)
    assert.equal(scoring.getBonusScore('strength', 29, 100, 'male-lower'), 10)
    assert.equal(scoring.getBonusScore('strength', 35, 100, 'male-lower'), 10)
  })

  test('女生仰卧起坐加分', () => {
    assert.equal(scoring.getBonusScore('strength', 56, 100, 'female-lower'), 0)
    assert.equal(scoring.getBonusScore('strength', 58, 100, 'female-lower'), 1)
    assert.equal(scoring.getBonusScore('strength', 60, 100, 'female-lower'), 2)
    assert.equal(scoring.getBonusScore('strength', 69, 100, 'female-lower'), 10)
  })

  test('耐力跑加分', () => {
    assert.equal(scoring.getBonusScore('endurance', 197, 100, 'male-lower'), 0)
    assert.equal(scoring.getBonusScore('endurance', 193, 100, 'male-lower'), 1)
    assert.equal(scoring.getBonusScore('endurance', 162, 100, 'male-lower'), 10)
    assert.equal(scoring.getBonusScore('endurance', 198, 100, 'female-lower'), 0)
    assert.equal(scoring.getBonusScore('endurance', 193, 100, 'female-lower'), 1)
  })

  test('未达 100 分不产生附加分', () => {
    assert.equal(scoring.getBonusScore('strength', 29, 95, 'male-lower'), 0)
    assert.equal(scoring.getBonusScore('endurance', 162, 90, 'male-lower'), 0)
  })

  console.log('\n[完整计算]')
  test('手算样例：男 / 大二，总分 78.1，及格', () => {
    const inputs = {
      heightCm: 175,
      weightKg: 68,
      vitalCapacity: 4200,
      sprint50: 7.4,
      sitAndReach: 15,
      standingLongJump: 245,
      strength: 12,
      enduranceSeconds: 245,
    }
    const result = scoring.calcResult(inputs, sampleProfile)
    assert.equal(result.bmi, 22.2)
    assert.equal(result.isComplete, true)
    assert.equal(result.completedCount, 7)
    assert.equal(result.standardScore, 78.1)
    assert.equal(result.bonusScore, 0)
    assert.equal(result.totalScore, 78.1)
    assert.equal(result.grade, 'pass')
    assert.deepEqual(result.items.map(item => item.score), [100, 78, 76, 76, 78, 68, 70])
  })

  test('满分样例：标准分 100 + 附加分 20 = 总分 120', () => {
    const inputs = {
      heightCm: 175,
      weightKg: 68,
      vitalCapacity: 5040,
      sprint50: 6.7,
      sitAndReach: 24.9,
      standingLongJump: 273,
      strength: 29,
      enduranceSeconds: 162,
    }
    const result = scoring.calcResult(inputs, sampleProfile)
    assert.equal(result.standardScore, 100)
    assert.equal(result.bonusScore, 20)
    assert.equal(result.totalScore, 120)
    assert.equal(result.grade, 'excellent')
  })

  test('缺项和非法值不计算总分', () => {
    const empty = scoring.calcResult(scoring.createEmptyInputs(), sampleProfile)
    assert.equal(empty.completedCount, 0)
    assert.equal(empty.totalScore, null)
    assert.equal(empty.grade, null)

    const invalid = scoring.calcResult({
      ...scoring.createEmptyInputs(),
      heightCm: 90,
      weightKg: 68,
      vitalCapacity: 4200,
      sprint50: 7.4,
      sitAndReach: 15,
      standingLongJump: 245,
      strength: 12,
      enduranceSeconds: 245,
    }, sampleProfile)
    assert.equal(invalid.isComplete, false)
    assert.equal(invalid.totalScore, null)
    assert.equal(invalid.items[0].status, 'invalid')
  })

  console.log('\n[格式化]')
  test('时间格式化', () => {
    assert.equal(format.formatDuration(197), '3:17')
    assert.equal(format.formatTimeMark(197), '3′17″')
    assert.equal(format.splitDuration(197).minutes, 3)
    assert.equal(format.splitDuration(197).seconds, 17)
  })

  test('负数四舍五入', () => {
    assert.equal(format.roundTo(-1.25, 1), -1.3)
    assert.equal(format.roundTo(1.25, 1), 1.3)
  })

  console.log(`\n${passed} passed, ${failed} failed`)
  if (failed > 0) process.exitCode = 1
} finally {
  await server.close()
}
