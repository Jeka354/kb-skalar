---
title: "Принудительное удаление тенанта S3"
description: "Завершение удаления тенанта S3, если процесс удаления не завершился полностью (статус REMOVING в конфигурации)."
sidebar_position: 50
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

:::warning

Процесс удаления тенанта не завершился в полном объеме

В случае удаление тенанта S3, процесс удаления завершился не полностью. Обнаружить возможно при помощи команды "ostor-ctl get-config -V", в выводе команды будут тенанты(VOL\_ID) в статусе "REMOVING" долгое время.

:::
```
VOL_ID             TYPE     STATE
0100000000000002   OBJ     READY
0100000000000005   OBJ     READY
0100000000000006   OBJ  REMOVING
```

:::warning

Команда "ostor-ctl rm-vol" запросит пароль от кластера s3

:::
**Удаление тенанта**

```bash
ostor-ctl rm-vol -F -V 0100000000000006
```

```
Volume(0100000000000006) successfully removed from configuration
```
