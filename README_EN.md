![AesthetIQ](assets/logo/banner.svg)

[Explore the comparison](https://aesthetiq.cabbxge.chatgpt.site/#compare) · [中文](README.md)

## AI-Generated Image Quality Assessment & Selection Platform

Which image would you put on a product page? A marketing team can receive several attractive variations from the same prompt. A close look at the dropper, bottle rim or reflection can change the final choice.

AesthetIQ ranks candidates by aesthetic score and highlights areas worth inspecting. The reviewer checks the original image and makes the final selection.

| A · 81.24 | B · 80.69 | C · 80.57 |
|:--:|:--:|:--:|
| ![A](assets/cases/serum-01.jpg) | ![B](assets/cases/serum-02.jpg) | ![C](assets/cases/serum-03.jpg) |

A and B are only 0.55 points apart. Select both in the [interactive example](https://aesthetiq.cabbxge.chatgpt.site/#compare), toggle the heatmap, adjust transparency and enlarge each image. Warmer colors indicate stronger relative responses across the three examples. The overlay covers the central square. Check the edges separately. A response value cannot establish the probability of a defect.

All three images depict a fictional product generated with AI for AesthetIQ. Scores and response maps were computed in advance. The displayed score is the original model output multiplied by 100. The page requires no sign-in and accepts no uploads. To explore offline, download and extract the repository and open `index.html`.

## Architecture

![Review process](assets/architecture/workflow.svg)

The private workspace submits jobs through a controlled API. Processing takes place on the server. The public viewer reads only the three precomputed examples.

![System architecture](assets/architecture/system.svg)

**AesthetIQ** · The underlying aesthetic evaluation model was developed in-house. Its implementation and weights remain private. See the [notice](NOTICE.md).
