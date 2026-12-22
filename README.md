![AesthetIQ](assets/logo/banner.svg)

[体验三图优选](https://aesthetiq.cabbxge.chatgpt.site/#compare)　·　[系统架构](#系统架构)　·　[English](README_EN.md)

## 同一款商品，哪张图适合做主视觉？

在电商营销团队里，设计师会为同一个商品生成多版素材。缩略图都很吸引人，放大之后，瓶口的形状、滴管的连接处或倒影的一处细节，都可能改变最终选择。

AesthetIQ 将同一提示词下的候选图放在一起。先看按美学分排出的顺序，再对照原图检查局部响应，最后由审核人员决定采用哪一张。

## 高山植萃系列

| 候选 A · 81.24 | 候选 B · 80.69 | 候选 C · 80.57 |
|:--:|:--:|:--:|
| ![候选 A](assets/cases/serum-01.jpg) | ![候选 B](assets/cases/serum-02.jpg) | ![候选 C](assets/cases/serum-03.jpg) |

三张图均为 AesthetIQ 原创 AI 生成的虚构商品示例。分数和热图来自模型预计算，展示分数为原始值乘 100。

**试着比较 A 和 B。** 两者只差 0.55 分。在[案例页](https://aesthetiq.cabbxge.chatgpt.site/#compare)勾选两张图，打开风险热图，拖动透明度并放大查看。三图共用同一色标，暖色表示局部响应较高。响应只覆盖中心正方形，不能直接解读为缺陷概率。请同时检查原图边缘与商品信息。

页面无需登录，不接收图片上传。也可以下载本仓库并解压，双击 `index.html` 离线体验。

## 系统架构

![从素材接入到人工复核](assets/architecture/workflow.svg)

企业工作台通过受控接口提交评价任务，服务端负责计算并返回结果。公开案例页独立读取三张图片的预计算结果，业务数据和推理引擎留在私有环境。

![系统总体架构](assets/architecture/system.svg)

**AesthetIQ** · 本项目基于自主研发的生成图像美学质量评价模型构建。此处仅展示产品、架构和三张示例的预计算结果。核心算法和模型权重暂不公开。[使用声明](NOTICE.md)
