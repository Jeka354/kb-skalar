---
title: "Ошибка CreateBucket: exceeded maximum number of attempts, 3"
description: "Материал по машине МХД.О: ошибка createbucket: exceeded maximum number of attempts, 3."
sidebar_position: 20
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

При создании корзины через модуль UI(S3gateway-control) возникает ошибка

:::tip

Текст ошибки

CreateBucket, exceeded maximum number of attempts, 3

:::
## Пример ошибке на скриншоте

&lt;!-- TODO(review): изображение 189209889.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

### Причина такой ошибки - в тенанте нет ни одного работающего сервиса ACC

**Способ проверки**

```bash
ostor-ctl agent-status
```

```
S3GW   8000000000000005     ACTIVE        2    1884634   03767e93619f44a9   127.0.0.1:8000
 ACC   400000000000007b    OFFLINE        2      68192   0000000000000000
 ACC   4000000000000077    OFFLINE        2      69434   0000000000000000
 ACC   4000000000000073    OFFLINE        2     241951   0000000000000000
 ACC   400000000000006f    OFFLINE        2     514307   0000000000000000
 ACC   400000000000006b    OFFLINE        2     518214   0000000000000000
 ACC   4000000000000067    OFFLINE        2     518535   0000000000000000
 ACC   4000000000000063    OFFLINE        2     518763   0000000000000000
 ACC   4000000000000054    OFFLINE        2     520812   0000000000000000
 ACC   400000000000004d    OFFLINE        2     520812   0000000000000000
 ACC   4000000000000045    OFFLINE        2     520810   0000000000000000
 ACC   4000000000000025    OFFLINE        2     520812   0000000000000000
 ACC   4000000000000019    OFFLINE        2     520813   0000000000000000
 ACC   4000000000000011    OFFLINE        2     520811   0000000000000000
 ACC   4000000000000008    OFFLINE        2     520811   0000000000000000
 ACC   4000000000000004    OFFLINE        2     520812   0000000000000000
  OS   100000000000007a     ACTIVE        2       5574   03767e93619f44a9   10.0.0.3:42355
  OS   1000000000000076     ACTIVE        2       5574   03767e93619f44a9   10.0.0.3:41149
```

#### Способ решения проблемы

- Миграция сервиса на заведомо работающий сервер кластера

**Получение списка серверов кластера и миграция сервиса**

```bash
shaman stat | grep Active | rev | awk '{print $2}'
ostor-ctl bind -H <ID узла> -S <ID сервиса>
```

- Удаление зависших в удалении тенантов

**Поиск "зависших" в удалении тенантов и их удаление**

```bash
ostor-ctl get-config | grep REMOVING
ostor-ctl rm-vol -V <VOL ID>
```

## Так же, если ошибка выглядит как

```
operation error S3: CreateBucket, exceeded maximum number of attempts, 3, https response error StatusCode: 503, RequestID: , HostID: , api error ServiceUnavailable: Service Unavailable
```

:::warning

То стоит проверить конфигурационный файл /etc/haproxy/conf.d/http.cfg возможно у вас неправильные адреса

:::
