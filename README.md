# <img src="assets/logo/mark.svg" width="32" alt=""> AesthetIQ

设计师交了三张图，运营要一个活动横幅、一张商品主图和一张社媒海报。AesthetIQ 把选图、试排与人工复核放在同一份提案里。

**[制作版位提案](https://rabbitshady.github.io/AesthetIQ/)**　[三图质检](https://rabbitshady.github.io/AesthetIQ/#compare)　[业务流程与系统架构](https://rabbitshady.github.io/AesthetIQ/#architecture)　[评分说明](https://rabbitshady.github.io/AesthetIQ/#guide)　[English](README_EN.md)

[![活动横幅试排，原图、文案和确认进度](assets/screenshots/studio.jpg)](https://rabbitshady.github.io/AesthetIQ/)

## 从一张横幅做起

1. 在横幅上拖动照片，把标题从左侧移到右侧。观察文字是否遮住滴管，打开热图对照原图的局部响应。
2. 为横幅、主图与海报分别选择原图。三个版位独立调整取景和文案。采用模型首选以外的版本时，写下改选理由。
3. 打开「提案清单」查看三版效果。未确认时可以打印草稿，全部确认后可以导出 JSON。改动某一版后，只有该版需要重新确认。

裁切、文字和版位是设计预览。模型只评价原图。清单保留每个版位的原文件名、裁切位置、文案和人工决定，便于下一位审核人核对。

## 高山植萃系列

[![并排对比三张精华液主图，查看美学分、风险热图和文案留白](assets/screenshots/selection.jpg)](https://rabbitshady.github.io/AesthetIQ/#compare)

[候选 A · 81.24](assets/cases/serum-01.jpg)　[候选 B · 80.69](assets/cases/serum-02.jpg)　[候选 C · 80.57](assets/cases/serum-03.jpg)

A 和 B 只差 **0.55 分**。如果运营要求活动标题改放右侧，原先的第一名还合适吗？

1. 进入[三图质检](https://rabbitshady.github.io/AesthetIQ/#compare)，打开「排版预览」，把文案从左移到右。观察标题与瓶肩、滴管的相对位置。
2. 在「全部候选」中选「A 与 B」。切换「风险热图」，用「同步放大」对照原图检查瓶口和倒影。
3. 选一张主图，打开「选图记录」写下理由。若都不合适，取消选择并填写退回理由。可打印或另存为 PDF。

**数据说明**　三张图是 AesthetIQ 原创 AI 生成的虚构商品示例。美学分为模型原始值乘以 100，按未舍入值计算分差。热图展示预计算的局部响应，三图共用色标。暖色提示值得复查的位置，无法据此判定缺陷概率。商品外观和品牌合规由人确认。

**现场演示**　无需登录，页面不接收图片上传，不发起实时推理。选择与意见仅保留在当前页面，刷新后清空。也可下载仓库并解压，直接打开 `index.html` 离线体验。

## 从设计交图到品牌定稿

![素材接入、排序、人工复核与结果导出](assets/architecture/workflow.svg)

| 交接环节 | 业务风险 | 试点时怎么验收 |
|---|---|---|
| 设计交给运营 | 商品主图与促销横幅混排 | 核对商品、版位和提示词，确保组内用途相同 |
| 运营提交审核 | 部分结果缺失引起误选 | 模拟单张失败，核实整组暂停推荐，补齐后再排序 |
| 品牌确认版本 | 排名变化导致选图意见错位 | 人工改选后，用原图编号逐项核对图片、推荐与最终决定 |

## 系统架构

![企业工作台与公开案例分离的系统架构](assets/architecture/system.svg)

企业接入方案将素材、推理和复核记录保留在受控环境。公开选片台独立读取三张示例，推理服务离线时仍可演示。表中验收动作为试点设计，未涉及真实客户订单。

**AesthetIQ** 基于自主研发的生成图像美学质量评价模型构建。此处仅展示产品、架构与三张原创示例的预计算结果。核心算法与权重暂不公开。[使用声明](NOTICE.md)
