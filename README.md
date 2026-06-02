# 人生进度条 · Life Progress Bar

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue?style=flat-square" alt="version">
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="license">
  <img src="https://img.shields.io/badge/built%20with-Vanilla%20JS-f7df1e?style=flat-square&logo=javascript" alt="js">
  <img src="https://img.shields.io/badge/no%20dependencies-✓-brightgreen?style=flat-square" alt="no deps">
</p>

<p align="center">
  <strong>将你的人生，渲染成一段独一无二的音频波形。</strong><br>
  <em>Render your life as a one-of-a-kind audio waveform.</em>
</p>

---

## 预览 · Preview

每个人的人生进度条形状都不同——普通岁月如低沉的噪声，里程碑事件如突起的尖峰，共同构成属于你自己的"人生波形"。

> 修改 `config.json` → 刷新浏览器 → 看到属于你的波形。

---

## 功能特性 · Features

| 功能 | 说明 |
|------|------|
| 🎵 **音频波形可视化** | 每年一根柱子，高低由多层正弦叠加模拟有机噪声，宛如真实音频波形 |
| ⭐ **里程碑高亮** | 重要程度 1–5 控制柱子高度，彩色光晕标注，视觉冲击强烈 |
| ⏮ **过去 / 未来分区** | 当前年龄左侧明亮（蓝→紫渐变），右侧暗化，未来蒙着阴影 |
| ▶ **实时动画** | 柱子持续轻微呼吸浮动，可一键暂停/播放 |
| 🎯 **悬停交互** | 鼠标悬停显示事件 tooltip，对应事件卡片同步高亮 |
| 📱 **响应式布局** | 自适应桌面与移动端，Canvas 随窗口宽度动态缩放 |
| ⚙️ **零依赖** | 纯 HTML + CSS + Vanilla JS，无需 Node.js / 打包工具 |

---

## 快速开始 · Quick Start

```bash
git clone https://github.com/CraziJ/life-progress.git
cd life-progress
```

用任意浏览器打开 `index.html` 即可运行。

> 推荐配合 VS Code 的 **Live Server** 插件，保存后自动刷新。

---

## 定制你的人生 · Customization

**只需编辑一个文件：`config.json`**

```jsonc
{
  "name": "你的名字",
  "birthYear": 2000,        // 出生年份，自动计算当前年龄
  "lifeExpectancy": 90,     // 预期寿命（决定进度条总长度）
  "currentAge": null,       // null = 自动，也可手动覆盖
  "events": [
    {
      "age": 18,
      "title": "成人礼",
      "category": "milestone",   // 见下方类别表
      "importance": 5,           // 1（低）~ 5（高），控制柱子高度
      "description": "正式踏入成人的世界"
    }
  ]
}
```

### 事件类别 · Event Categories

| `category` | 颜色 | 适用场景 |
|------------|------|----------|
| `milestone` | 🟡 金色 | 出生、成年、结婚等重大节点 |
| `education` | 🔵 蓝色 | 入学、毕业、获得学位 |
| `skill`     | 🟢 绿色 | 学会某项技能、获得证书 |
| `work`      | 🟠 橙色 | 工作、创业、职业转变 |
| `family`    | 🩷 粉色 | 家庭事件、子女诞生 |
| `travel`    | 🟣 紫色 | 旅行、移居 |

---

## 项目结构 · Project Structure

```
life-progress/
├── index.html      # 页面结构
├── style.css       # 暗色主题样式
├── main.js         # Canvas 波形渲染 + 动画逻辑
├── config.json     # ← 只需改这里
└── README.md
```

---

## 技术实现 · How It Works

```
波形高度算法
├── 普通年份：6 层正弦叠加（不同频率/相位）→ 有机噪声
│            + 实时动画偏移 sin(time + age × phase)
└── 事件年份：importance / 5 × maxHeight → 线性映射
             + 轻微脉动 0.04 × sin(time × 1.6)

颜色方案
├── 过去（蓝 → 紫线性插值，按 age / currentAge）
├── 未来（固定 15% 透明度 + 暗化叠加层）
└── 事件（按 category 分配色值 + Canvas shadowBlur glow）
```

---

## 同步更新 · Keeping It Up to Date

每次修改 `config.json` 后：

```bash
git add config.json
git commit -m "update: 添加新事件 - <事件名>"
git push
```

---

## 开源协议 · License

[MIT](LICENSE) © CraziJ

---

<p align="center">
  <sub>每一段旋律，都是你独有的岁月。</sub>
</p>
