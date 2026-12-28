---
title: "Обработка и балансировка запросов МХДО"
description: "Обработка и балансировка запросов в машине МХД.О."
sidebar_position: 30
tags: [concept]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в источнике — уточнить -->
<!-- TODO(review): схема обработки запросов выполнена в mermaid — без официального плагина @docusaurus/theme-mermaid она отображается как код -->


<!-- [![Обработка и балансировка запросов МХДО](../img/189219882.png)] -->


```mermaid

graph TD
    %% Блоки NS и vCPU (левая группа)
    NS1["NS"]
    vCPU1["1 vCPU"]
    NS2["NS"]
    vCPU2["1 vCPU"]

    %% Связи NS -> vCPU
    NS1 -->|1 vCPU| vCPU1
    NS2 -->|1 vCPU| vCPU2

    %% Программно-определяемое хранилище (левая группа)
    Storage1["Программно-<br/>определяемое<br/>хранилище"]
    Cylinder1["Диск"]
    Cylinder2["Диск"]
    Cylinder3["Диск"]
    Cylinder4["Диск"]
    Cylinder5["Диск"]

    %% Метаданные (левая группа)
    Meta1["Метаданные"]

    %% Связи vCPU -> Метаданные -> Хранилище
    vCPU1 -.-> Meta1
    vCPU2 -.-> Meta1
    Meta1 -.-> Storage1
    Storage1 -.-> Cylinder1
    Storage1 -.-> Cylinder2
    Storage1 -.-> Cylinder3
    Storage1 -.-> Cylinder4
    Storage1 -.-> Cylinder5

    %% Блок AB (центр сверху)
    AB["AB"]
    
    %% Стрелка "Сплитирование"
    Split["Сплитирование"]
    Split -->|-->| NS1

    %% --- Правая группа ---
    
    %% Блоки NS и vCPU (правая группа)
    NS3["NS"]
    vCPU3["1 vCPU"]
    NS4["NS"]
    vCPU4["1 vCPU"]
    NS5["NS"]
    vCPU5["1 vCPU"]

    %% Связи NS -> vCPU (правая группа)
    NS3 -->|1 vCPU| vCPU3
    NS4 -->|1 vCPU| vCPU4
    NS5 -->|1 vCPU| vCPU5

    %% Программно-определяемое хранилище (правая группа)
    Storage2["Программно-<br/>определяемое<br/>хранилище"]
    Cylinder6["Диск"]
    Cylinder7["Диск"]
    Cylinder8["Диск"]
    Cylinder9["Диск"]
    Cylinder10["Диск"]

    %% Метаданные (правая группа)
    Meta2["Метаданные"]

    %% Связи vCPU -> Метаданные -> Хранилище (правая группа)
    vCPU3 -.-> Meta2
    vCPU4 -.-> Meta2
    vCPU5 -.-> Meta2
    Meta2 -.-> Storage2
    Storage2 -.-> Cylinder6
    Storage2 -.-> Cylinder7
    Storage2 -.-> Cylinder8
    Storage2 -.-> Cylinder9
    Storage2 -.-> Cylinder10

    %% Детализация дисков (цветные квадраты справа)
    ColorBlock1["#00BEC8"]
    ColorBlock2["#9E28B5"]
    ColorBlock3["#E43D30"]
    ColorBlock4["#FFB718"]
    ColorBlock5["#1AA1DE"]
    ColorBlock6["#00A19B"]

    Cylinder10 -.-> ColorBlock1
    Cylinder10 -.-> ColorBlock2
    Cylinder10 -.-> ColorBlock3
    Cylinder10 -.-> ColorBlock4
    Cylinder10 -.-> ColorBlock5
    Cylinder10 -.-> ColorBlock6

    %% Детализация дисков (цветные квадраты слева)
    ColorBlock7["#00BEC8"]
    ColorBlock8["#9E28B5"]
    ColorBlock9["#E43D30"]
    ColorBlock10["#FFB718"]
    ColorBlock11["#1AA1DE"]
    ColorBlock12["#00A19B"]

    Cylinder5 -.-> ColorBlock7
    Cylinder5 -.-> ColorBlock8
    Cylinder5 -.-> ColorBlock9
    Cylinder5 -.-> ColorBlock10
    Cylinder5 -.-> ColorBlock11
    Cylinder5 -.-> ColorBlock12

    style NS1 fill:#0082B4,stroke:#0082B4,color:white
    style vCPU1 fill:#FFB71B,stroke:#FFB71B,color:black
    style NS2 fill:#0082B4,stroke:#0082B4,color:white
    style vCPU2 fill:#FFB71B,stroke:#FFB71B,color:black
    
    style Storage1 fill:none,stroke:#00BEC8,stroke-dasharray: 5 5
    style Cylinder1 fill:none,stroke:#0082B4
    style Cylinder2 fill:none,stroke:#0082B4
    style Cylinder3 fill:none,stroke:#0082B4
    style Cylinder4 fill:none,stroke:#0082B4
    style Cylinder5 fill:none,stroke:#0082B4

    style Meta1 fill:none,stroke:none
    style AB fill:none,stroke:none

    style Split fill:none,stroke:none,color:#E43D30

    style NS3 fill:#0082B4,stroke:#0082B4,color:white
    style vCPU3 fill:#FFB71B,stroke:#FFB71B,color:black
    style NS4 fill:#0082B4,stroke:#0082B4,color:white
    style vCPU4 fill:#FFB71B,stroke:#FFB71B,color:black
    style NS5 fill:#0082B4,stroke:#0082B4,color:white
    style vCPU5 fill:#FFB71B,stroke:#FFB71B,color:black

    style Storage2 fill:none,stroke:#00BEC8,stroke-dasharray: 5 5
    style Cylinder6 fill:none,stroke:#0082B4
    style Cylinder7 fill:none,stroke:#0082B4
    style Cylinder8 fill:none,stroke:#0082B4
    style Cylinder9 fill:none,stroke:#0082B4
    style Cylinder10 fill:none,stroke:#0082B4

    style Meta2 fill:none,stroke:none

    style ColorBlock1 fill:#00BEC8,stroke:#00BEC8
    style ColorBlock2 fill:#9E28B5,stroke:#9E28B5
    style ColorBlock3 fill:#E43D30,stroke:#E43D30
    style ColorBlock4 fill:#FFB718,stroke:#FFB718
    style ColorBlock5 fill:#1AA1DE,stroke:#1AA1DE
    style ColorBlock6 fill:#00A19B,stroke:#00A19B

    style ColorBlock7 fill:#00BEC8,stroke:#00BEC8
    style ColorBlock8 fill:#9E28B5,stroke:#9E28B5
    style ColorBlock9 fill:#E43D30,stroke:#E43D30
    style ColorBlock10 fill:#FFB718,stroke:#FFB718
    style ColorBlock11 fill:#1AA1DE,stroke:#1AA1DE
    style ColorBlock12 fill:#00A19B,stroke:#00A19B


```
