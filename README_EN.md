# <img src="assets/logo/mark.svg" width="32" alt=""> AesthetIQ

Compare product images generated from one prompt, check room for campaign copy and record a human decision for brand review.

**[Open the viewer](https://rabbitshady.github.io/AesthetIQ/)**　[Workflow and architecture](https://rabbitshady.github.io/AesthetIQ/#architecture)　[Score guide](https://rabbitshady.github.io/AesthetIQ/#guide)　[中文](README.md)

## Alpine botanical serum

[![Compare three product photos and inspect their scores, heatmaps and copy placement](assets/screenshots/selection.jpg)](https://rabbitshady.github.io/AesthetIQ/)

[Image A · 81.24](assets/cases/serum-01.jpg)　[Image B · 80.69](assets/cases/serum-02.jpg)　[Image C · 80.57](assets/cases/serum-03.jpg)

A leads B by just **0.55 points**. Would you still choose A if the campaign headline moved to the right?

1. Open **排版预览** and switch the headline from left to right. Check whether it obscures the dropper or bottle.
2. Choose **A 与 B** from the dropdown. Toggle the heatmap (**风险热图**) and zoom in together (**同步放大**). Check the original images before drawing conclusions.
3. Pick an image and open **选图记录** to explain your choice. To return the entire set, clear your selection and give a reason. Print the review or save it as a PDF.

The three AI-generated images depict a fictional product. AesthetIQ precomputed the scores and local response maps. Displayed scores equal the original values multiplied by 100. Differences use unrounded values. All three overlays share one color scale. A warm region warrants inspection and cannot establish the probability of a defect.

This public viewer needs no sign-in and accepts no uploads. It makes no inference requests. Review notes stay in the page until reload. For an offline demo, extract the repository and open `index.html`.

## From creative handoff to approval

![Workflow for scoring, reviewing and exporting a selection](assets/architecture/workflow.svg)

| Stage | Risk | Proposed acceptance check |
|---|---|---|
| Grouping | Banners and product shots compete for the same slot | Match product, placement and prompt before comparing |
| Scoring | A missing result changes the shortlist | Simulate a failed item and verify that ranking waits for the complete group |
| Approval | Reordering attaches a note to the wrong image | Override the suggestion and trace the approved image back to its original ID |

## System architecture

![Public examples and controlled enterprise processing](assets/architecture/system.svg)

In the proposed enterprise deployment, images, inference and approval records remain in the controlled environment. The public demo works independently of the inference service. The acceptance scenarios are illustrative.

**AesthetIQ** uses an independently developed image aesthetics model. This repository presents the product, its architecture and three precomputed examples. The implementation of the model and its weights remain private. [Notice](NOTICE.md)
