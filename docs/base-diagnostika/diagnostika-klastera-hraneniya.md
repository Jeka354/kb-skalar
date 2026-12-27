---
title: "Диагностика кластера хранения"
description: "Материал по машине МХД.О: диагностика кластера хранения."
sidebar_position: 40
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §3 исходника «copy_ Базовая диагностика МХД.О.md»; проверить связность и заголовок -->

:::tip

Ссылка на источник

Базовая диагностика кластера Хранения и S3&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Базовая диагностика кластера Хранения и S3.md» -->

:::
## Получение состояния кластера хранения

**имя кластера**

```bash
cat /mnt/vstorage/.vstorage.info/clustername 

### должен существовать каталог совпадающий с именем кластера
/etc/vstorage/clusters/<clustername>/
```

**Получение статуса кластера хранения**

```bash
vstorage -c <имя кластера хранения> top 
```

:::warning

нажать h - (помощь) вывод описания доступных ключей;  
например, нажать v - для вывода расширенной информации;

:::

:::tip

На что обратить внимание в первую очередь

**Cluster** \&lt;имя кластера\>: \&lt;состояние кластера\> -  состояния отличающиеся от "healthy", сигнализируют о наличии проблем в работе кластера;  
**Space**: \&lt;\[cтатус\]\> - характеристика доступного дискового массива. Статус "\[OK\]" может измениться при отсутствии свободного дискового пространства;  
**License**: \<cтатус\> - License: ACTIVE" - статус лицензии. Значение отличное от "ACTIVE", говорит о наличии проблем с лицензией. "expiration: дд/мм/гггг" - дата окончания лицензии. "capacity: хххTB" - лицензированный объем. "used: хххMB" - использовано из лицензионного объема.  
Таблица с информацией о работе сервисов **MDS/CS**, поле STATUS (статус сервисов) - Значение отличное от "avail/active", сигнализируют о наличии проблем с сервисом;  
Таблица с информацией о событиях зафиксированных кластером хранения, поле SEV (важность события) - Обратить внимание на сообщения отличающихся от "INF";

`IO QDEPTH` - содержит среднюю длину очереди запросов и максимальную длину очереди запросов во всем кластере за последние 60 секунд, [подробнее](https://docs.cyberprotect.ru/ru-RU/CyberInfrastructure/6.7/admin/#automatical-data-balancing.html)

:::
<details>
<summary>Пример вывода</summary>

```
Cluster 'skala-edz1': healthy
Space: [OK] allocatable 99.9TB (+443TB unlicensed) of 572TB, free 99.9TB of 100TB
MDS nodes: 5 of 5, epoch uptime: 8d 13h
CS nodes:  460 of 460 (460 avail, 0 inactive, 0 offline)
License: ACTIVE (expiration: 09/09/2024, capacity: 100TB, used: 724MB)
Replication:  1 norm,  1 limit
IO:       read     0B/s (  0ops/s), write     0B/s (  0ops/s)

MDSID STATUS   %CTIME   COMMITS   %CPU    MEM   UPTIME HOST
    2 avail      0.0%       0/s   0.0%   190m   8d 13h 10.1.151.66:2510
    3 avail      0.0%       1/s   0.2%   190m   8d 13h 10.1.151.67:2510
    4 avail      0.0%       0/s   0.2%   188m   8d 13h 10.1.151.68:2510
    5 avail      0.0%       1/s   0.2%   188m   8d 13h 10.1.151.69:2510
M   1 avail      0.0%       1/s   1.4%   194m   8d 13h pplss-s3ru-edz-01-01.delta.sbrf.ru:2510

  CSID STATUS       SPACE  AVAIL REPLICAS   UNIQUE IOWAIT IOLAT(ms) QDEPTH HOST
  1043 active      1.24TB 1.18TB        8        0     0%       0/0    0.0 10.1.151.66
...
  1065 active      1.24TB 1.18TB        9        0     0%       0/0    0.0 10.1.151.66
  1071 active      1.24TB 1.18TB        7        0     0%       0/0    0.0 10.1.151.66
... (rows 1-7 of 460)
    CLID   LEASES     READ    WRITE     RD_OPS     WR_OPS     FSYNCS IOLAT(ms) HOST
    2571    0/205     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 pplss-s3ru-edz-01-01.delta.sbrf.ru
    2576    0/239     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.66
    2577    0/159     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.67
    2578    0/154     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.68
    2579    0/123     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.69

TIME               SYS SEV MESSAGE
10-06-24 23:54:36  MDS INF CS#1212, CS#1267, CS#1229, CS#1327, CS#1256, CS#1283, CS#1305, CS#1300 are active
...
10-06-24 23:54:37  MDS INF CS#1427, CS#1463, CS#1447, CS#1411 are active
10-06-24 23:54:43  MDS INF The cluster physical free space: 572.4Tb (99%), total 572.4Tb
11-06-24 00:22:56  JRN INF   gen.license_status=6U
11-06-24 00:22:56  MDS INF License is ACTIVE

```

</details>

<details>
<summary>Описание предоставленной информации о кластере хранения</summary>

```
Сводные данные по кластеру хранения  
Cluster 'skala-edz1': healthy  - имя кластера "skala-edz1" и его текущее состояние "healthy". Состояния отличающиеся от "healthy", сигнализируют о наличии проблем в работе кластера. Возможные статусы и их причины:  
    • healthy. Все серверы фрагментов в кластере работают.  
	• unknown. Недостаточно информации о состоянии кластера (например, из-за того, что master-сервер метаданных был выбран давно).  
	• degraded. Некоторые серверы фрагментов в кластере не работают. Не приводит к остановке кластера, требует замены дисков сервисов CS вызвавших сбой.  
	• failure. Большое число серверов фрагментов в кластере не работает; работа кластера S3 блокируется.  
	• SMART warning. Один или несколько физических дисков, подключенных к серверам кластера, находится в предотказном состоянии.   
Space: [OK] allocatable 99.9TB (+443TB unlicensed) of 572TB, free 99.9TB of 100TB - характеристики доступного дискового массива. Статус "[OK]" может измениться при отсутствии свободного дискового пространства, отсутствия лицензии и при превышении лицензионного дискового пространства.  
MDS nodes: 5 of 5, epoch uptime: 8d 13h - статус сервисов метеоданных(MDS) в кластере: "5 of 5" - кол-во доступных сервисов в кластере, epoch uptime: 8d 13h - время работы без отказа в сервисе метеоданных(MDS)  
CS nodes:  460 of 460 (460 avail, 0 inactive, 0 offline) - статус сервисов фрагментов(CS). "460 of 460" - кол-во доступных сервисов в кластере, "(460 avail, 0 inactive, 0 offline)" - указывает кол-во сервисов CS находящихся в возможных статусах.  
License: ACTIVE (expiration: 09/09/2024, capacity: 100TB, used: 724MB) - статус лицензии кластера хранения. "License: ACTIVE" - статус лицензии. Значение отличное от "ACTIVE", говорит о наличии проблем с лицензией. "expiration: 09/09/2024" - дата окончания лицензии. "capacity: 100TB" - лицензированный объем. "used: 724MB" - использовано из лицензионного объема.  
Replication:  1 norm,  1 limit - характеристика избыточности корневого раздела кластера хранения. "1 norm" - кол-во доступных доменов отказа, необходимых для работы; "1 limit" - минимально возможное кол-во доменов отказа в кластере.  
IO:       read     0B/s (  0ops/s), write     0B/s (  0ops/s) - информация по операциям ввода вывода в кластере хранения. "read     0B/s (  0ops/s)" - характеристика операций чтения в объеме считаной информации за сек. и кол-ве операций в сек. "write     0B/s (  0ops/s)" - характеристика операций записи в объеме записанной информации за сек. и кол-ве операций в сек.  
  
Таблица с информацией о работе сервисов MDS  
MDSID STATUS   %CTIME   COMMITS   %CPU    MEM   UPTIME HOST  
    2 avail      0.0%       0/s   0.0%   190m   8d 13h 10.1.151.66:2510  
    3 avail      0.0%       1/s   0.2%   190m   8d 13h 10.1.151.67:2510  
    4 avail      0.0%       0/s   0.2%   188m   8d 13h 10.1.151.68:2510  
    5 avail      0.0%       1/s   0.2%   188m   8d 13h 10.1.151.69:2510  
M   1 avail      0.0%       1/s   1.4%   194m   8d 13h pplss-s3ru-edz-01-01.delta.sbrf.ru:2510  
Столбцы содержат следующую информацию:   
MDSID - цифровое значение указывает ID(уникальный идентификатор сервиса MDS), буква "M" напротив одного из сервисов указывает на его статус мастера в кластере. Статус мастера может перемещаться между сервисами из-за сбоя в работе предыдущего мастера.  
STATUS - статус сервиса MDS  
%CTIME - процентный показатель обработанных транзакций сервисом метаданных  
COMMITS - кол-венный показатель обработанных транзакций сервисом метаданных  
%CPU - процент процессорного времени затраченного сервисом MDS  
MEM - объем используемой ОЗУ сервисом MDS  
UPTIME - время бессбойной работы сервиса MDS  
HOST - адрес на котором работает сервис MDS  
  
Таблица с информацией о работе сервисов CS  
  CSID STATUS       SPACE  AVAIL REPLICAS   UNIQUE IOWAIT IOLAT(ms) QDEPTH HOST  
  1043 active      1.24TB 1.18TB        8        0     0%       0/0    0.0 10.1.151.66  
...  
  1065 active      1.24TB 1.18TB        9        0     0%       0/0    0.0 10.1.151.66  
  1071 active      1.24TB 1.18TB        7        0     0%       0/0    0.0 10.1.151.66  
Столбцы содержат следующую информацию:  
CSID - уникальный идентификатор(ID) сервиса CS  
STATUS - статус сервиса CS. Значения отличающиеся от "active", говорят о наличии проблемы в работе сервиса CS  
SPACE - общий дисковая емкость сервиса CS  
AVAIL - доступная(свободная)дисковая емкость сервиса CS  
REPLICAS - кол-во копий(реплик) фрагментов хранящихся на сервисе CS  
IOWAIT - процентное отношение времени, затраченное на ожидание обработки операций ввода-вывода.  
IOLAT(ms) - среднее/максимальное время, в миллисекундах, которое потребовалось клиенту для завершения одной операции ввода-вывода в течение последних 20 секунд  
QDEPTH - средняя глубина дисковой очереди на сервисе CS  
HOST - адрес сервера на котором работает сервис CS  
  
Таблица с информацией о подключенных клиентах кластера хранения(сервера на которых подключен/смонтирован кластер хранения)  
    CLID   LEASES     READ    WRITE     RD_OPS     WR_OPS     FSYNCS IOLAT(ms) HOST
    2571    0/205     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 pplss-s3ru-edz-01-01.delta.sbrf.ru
    2576    0/239     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.66
    2577    0/159     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.67
    2578    0/154     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.68
    2579    0/123     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.69  
  
Столбцы содержат следующую информацию:  
CLID - уникальный идентификатор(ID) клиента кластера хранения  
LEASES - среднее число файлов, открытых клиентом для чтения/записи и еще не закрытых, в течение последних 20 секунд  
READ - средняя скорость, в байтах в секунду, с которой клиент читает данные, в течение последних 20 секунд  
WRITE - средняя скорость, в байтах в секунду, с которой клиент пишет данные, в течение последних 20 секунд  
RD_OPS - среднее число операций чтения в секунду, выполненных клиентом в течение последних 20 секунд  
WR_OPS - среднее число операций записи в секунду, выполненных клиентом в течение последних 20 секунд  
FSYNCS - среднее число операций синхронизации в секунду, выполненных клиентом в течение последних 20 секунд  
IOLAT(ms) - среднее/максимальное время, в миллисекундах, которое потребовалось клиенту для завершения одной операции ввода-вывода в течение последних 20 секунд  
HOST - имя хоста или IP-адрес клиента  
  
Таблица с информацией о событиях зафиксированных кластером хранения в процессе работы  
TIME               SYS SEV MESSAGE
10-06-24 23:54:36  MDS INF CS#1212, CS#1267, CS#1229, CS#1327, CS#1256, CS#1283, CS#1305, CS#1300 are active
...
10-06-24 23:54:37  MDS INF CS#1427, CS#1463, CS#1447, CS#1411 are active
10-06-24 23:54:43  MDS INF The cluster physical free space: 572.4Tb (99%), total 572.4Tb
11-06-24 00:22:56  JRN INF   gen.license_status=6U
11-06-24 00:22:56  MDS INF License is ACTIVE  
  
Столбцы содержат следующую информацию:  
TIME - время начала события  
SYS - компонент кластера, на котором произошло событие (например, MDS для сервера метаданных или JRN для локального журнала).  
SEV - важность события  
MESSAGE - описание события
```

</details>

## Работа с журналом событий кластера хранения

**просмотр журнала событий кластера хранения**

```json
vstorage -c <имя кластера хранения> get-event | tail
vstorage -c <имя кластера хранения> get-event --last-day     ### события за последний день 
vstorage -c <имя кластера хранения> get-event --last-week    ### события за последнюю неделю 
```

<details>
<summary>Пример вывода</summary>

```
connected to MDS#1
2024-06-10 23:45:58.086 MDS WRN: Initial settings are 1 data replica by default. Please change to more reliable 2 or 3 copies.
2024-06-10 23:46:15.659 JRN INF: MDS#1 at 10.1.151.65:2510 became master
2024-06-10 23:46:15.659 MDS WRN: License not installed, please add license using command load-license of vstorage.
2024-06-10 23:46:15.659 JRN INF:   mds.alloc.strict_tier=1U
2024-06-10 23:46:18.241 MON INF: MDS#1 was started
2024-06-10 23:46:36.358 MDS INF: Add new MDS#2 at 10.1.151.66:2510 by request from 10.1.151.66:51934
2024-06-10 23:46:38.533 MON INF: MDS#2 was started
2024-06-10 23:46:43.643 MDS INF: The cluster is healthy with 0 active CS
2024-06-10 23:46:43.643 MDS WRN: Low cluster physical free space: 0.0Gb (0%), total 0.0Gb
2024-06-10 23:46:48.577 MON INF: MDS#2 was stopped: re-synchronized with #1
```

</details>

## Сервисы CS / MDS

**Получение статуса локальных сервисов (CS/MDS)**

```bash
vstorage -c <имя кластера хранения> list-services
```

```
TYPE    ID      ENABLED                 STATUS                  DEVICE/VOLUME GROUP            DEVICE INFO                              PATH
CS      1277    enabled                 active [238402]         /dev/nvme0n2p1                 SAMSUNG MZQL23T8HCLS-00A07               /vstorage/7df20199-19ae-45c7-b0e2-064db3cb80b8/data
CS      1278    enabled                 active [238674]         /dev/nvme0n3p1                 SAMSUNG MZQL23T8HCLS-00A07               /vstorage/a2b7c16f-4a21-4568-b774-78d359508fdc/data
CS      1279    enabled                 active [238945]         /dev/nvme0n4p1                 SAMSUNG MZQL23T8HCLS-00A07               /vstorage/ce23dd09-2545-4ef9-9fe2-a52f3461f7cb/data
...
MDS     5       enabled                 active [176640]         /dev/nvme0n1p1                 SAMSUNG MZQL23T8HCLS-00A07               /vstorage/78c82aa2-2e0b-4981-9ae4-97d9fbd7994a/nvmemhdo/
```

<details>
<summary>Описание предоставленной информации о сервисах CS/MDS на хосте</summary>

```
TYPE - тип сервиса (CS или MDS)  
ID - уникальный идентификатор(ID) сервиса   
ENABLED - флаг включения сервиса в конфигурации (enabled/disabled)  
STATUS - текущее состояние сервиса (например: active/inactive/failed)  
DEVICE/VOLUME GROUP - диск или группа томов  
DEVICE INFO - краткая информация об устройстве  
PATH - путь (точка монтирования)
```

</details>

## Определение TIER

**Вывести список CS с их тирами и их журналами (если имеются)**

```bash
for d in $(vstorage -c  <Имя кластера>  list-services -C | awk 'NR>1 {print $NF}'); do tier=$(cat "$d/control/tier" 2>/dev/null); journal=$(readlink "$d/control/journal" 2>/dev/null); echo "$d TIER=${tier:-N/A}; J=${journal:-N/A}"; done
```

<details>
<summary>Пример вывода</summary>

```
/vstorage/11573292-5f6e-4650-a742-33291ff6f13f/data TIER=0; J=N/A
/vstorage/525e855a-c87b-4441-8870-34ff8b7b68ea/data TIER=0; J=N/A
/vstorage/5d277951-e0ae-465e-96b6-68880617c524/data TIER=0; J=N/A
/vstorage/7eefa9e1-0033-4eff-bfb0-9ab0608a2feb/data TIER=0; J=N/A
/vstorage/4aca72d5-e250-4194-90ea-b94ad65934e2/data TIER=0; J=N/A
/vstorage/20b2f4f5-5838-43b0-bc1e-0f28e000bf06/data TIER=0; J=N/A
```

```
  

```

```
  

```

</details>

**Получение настроек tier для сервисов NS тенанта**

```bash
export VOLID=<Vol_ID тенанта>; for i in $(ls /mnt/vstorage/vols/ostor/$VOLID/services/ | grep -E ^08); do vstorage -c <Имя кластера> get-attr /mnt/vstorage/vols/ostor/$VOLID/services/$i/ns* | grep "Path\|tier";done
```

<details>
<summary>Пример вывода</summary>

```
connected to MDS#5
Path: 'vstorage://nvmemhdo/vols/ostor/0100000000000006/services/080000000000024a/ns.data'
  tier=0
connected to MDS#5
Path: 'vstorage://nvmemhdo/vols/ostor/0100000000000006/services/080000000000024b/ns.data'
  tier=0
connected to MDS#5
Path: 'vstorage://nvmemhdo/vols/ostor/0100000000000006/services/080000000000024c/ns.data'
  tier=0
connected to MDS#5
Path: 'vstorage://nvmemhdo/vols/ostor/0100000000000006/services/080000000000024d/ns.data'
  tier=0... 
```

```
[Подробнее](../../../../../Скала-Р%20МХД.О/Главная/Скала-Р%20МХД.О/Типовые%20работы/Смена%20слоя%20хранения(tier)%20для%20NS.md)
```

```
  

```

</details>

:::warning

обычно на ssd/nvme - все может быть в одном тире;  
на hdd - NS могут быть вынесены на ssd

:::
### Автоматическая миграция данных между уровнями(tier)

:::danger

Не рекомендуется смешивать нагрузки разных уровней, тк это может снизить производительность кластера

:::
В режиме автоматической миграции при заполнении текущего уровня данные автоматически переносятся на более низкий. **Автоматическая миграция по умолчанию отключена.**   
Включить ее можно командой

```bash
vstorage -c <cluster_name> set-config mds.alloc.strict_tier=0
```

[Подробнее по ссылке](https://docs.cyberprotect.ru/ru-RU/CyberInfrastructure/6.7/admin/index.html#storage-tiers.html?Highlight=mds.alloc.strict_tier) 

## Ввод/вывод в/из обслуживания сервиса CS

потребуется ID сервиса(столбец ID из таблицы list-services)

**Введение в обслуживание**

```bash
vstorage -c <имя кластера хранения> rm-cs -m 1089
## Пример перевода всех сервисов CS сервера при помощи цикла, требуется подставить имя кластера ПАК
for i in $(vstorage -c <имя кластера хранения> list-services -C | grep CS | awk '{print $2}'); do vstorage -c mhdo-90 rm-cs -m $i; done
```

**Выведение из обслуживания**

```bash
vstorage -c <имя кластера хранения> rm-cs -m -U 1089
## Пример выведения всех сервисов CS сервера при помощи цикла, требуется подставить имя кластера ПАК
for i in $(vstorage -c <имя кластера хранения> list-services -C | grep CS | awk '{print $2}'); do vstorage -c mhdo-90 rm-cs -m -U $i; done
```

Проконтролировать текущее состояние сервисов CS можно при помощи утилиты vstorage -c \&lt;имя кластера хранения\> top, в блоке сервисов CS у сервисов в облуживании будет установлен статус "maintenance". При выведении из обслуживания статус должен сменится на "active".

```
  CSID STATUS       SPACE  AVAIL IOWAIT  SWAIT IOLAT(ms)  SLAT(ms) QDEPTH        RMW       JRMW     READ    WRITE     RD_OPS     WR_OPS    MAP_OPS       SYNC   DATASYNC HOST
  1089 maintenance 1.63TB 1.56TB     0%     0%       0/0       0/0    0.0     0ops/s     0ops/s     0B/s     0B/s     0ops/s     0ops/s     0ops/s     0ops/s     0ops/s 192.168.10.12
  1090 active      1.63TB 1.55TB     0%     0%       0/0       0/0    0.0     0ops/s     0ops/s     0B/s     0B/s     0ops/s     0ops/s     0ops/s     0ops/s     0ops/s 192.168.10.12
```

##  Мониторинг серверов фрагментов данных (CS)

Для анализа дисков воспользуйтесь встроенном мониторингом *vstorage -c \&lt;имя кластера\> top*

В выводе нажмите `c` - вывод всех сервисов CS (и их дисков), далее для переключения таблиц с метриками нажмите `i`

<details>
<summary>Примеры вывода</summary>

&lt;!-- TODO(review): изображение 189210479.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->**&lt;!-- TODO(review): изображение 189210477.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->**

</details>

<details>
<summary>Следует обратить внимание на следующие поля</summary>

```
STATUS - Статус сервера фрагментов данных. 
	active - Сервер фрагментов данных запущен и работает.
	failed - Процесс сервера фрагментов данных запущен, но возникла проблема с его диском.
	inactive - Сервер фрагментов данных временно недоступен. Сервер фрагментов данных помечается как неактивный (inactive) в течение первых 5 минут неактивности.
	offline - Сервер фрагментов данных неактивен в течение более чем 5 минут. Когда сервер фрагментов данных оказывается недоступен (offline), кластер начинает репликацию данных, чтобы восстановить те фрагменты, которые хранились на затронутом сервере фрагментов данных.
	dropped - Сервер фрагментов данных удален администратором.
	maintenance - Производится обслуживание сервера, на котором размещен сервер фрагментов данных.
	ill - Работа сервера фрагментов замедлена, что ведет к снижению производительности кластера. Сервер фрагментов изолирован от потока операций ввода-вывода кластера.

AVAIL - Объем доступного дискового пространства на сервере фрагментов данных.
IOWAIT - Процент времени, затраченный на ожидание выполнения операций ввода-вывода.
IOLAT - Среднее/максимальное время в миллисекундах, которое требовалось клиенту для выполнения одной операции ввода-вывода за последние 20 секунд.
QDEPTH - Средняя глубина очереди ввода-вывода на сервере фрагментов данных.
HOST - Имя хоста или IP-адрес сервера фрагментов данных. Убедиться, что используется IP-адрес правильной сети (сеть vstorage)

```

</details>

Подробнее [по ссылке](https://docs.cyberprotect.ru/ru-RU/CyberStorage/6.7/admin/#monitoring-chunk-servers.html)

##  Проверка настроенной схемы избыточности для тенанта

Чтобы проверить текущие параметры репликации, применяемые к кластеру, можно использовать vstorage get-attr команду.

```bash
vstorage -c <Имя кластера хранения> get-attr -p /vols/ostor/<VOL_ID тенанта>/services

```

:::tip

&lt;!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID 124419634) -->- там же описано как изменить  параметры и приведены примеры с выводами

:::
## Проверка работоспособности системных служб сервера с ролью "Хранилище"

**vstorage-csd**

```bash
systemctl status vstorage-csd.<имя кластера хранения>.*.service
```

***vstorage-csd.\&lt;имя кластера хранения\>.\*.service*** - каждый из процессов systemd является отдельным сервисом CS. Остановка одного процесса приводит к неработающему одному сервису CS

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
systemctl status vstorage-csd.nvmemhdo.1025.service 
● vstorage-csd.nvmemhdo.1025.service - vstorage-csd(/vstorage/11573292-5f6e-4650-a742-33291ff6f13f/data)
     Loaded: loaded (/usr/lib/systemd/system/vstorage-csd.nvmemhdo.1025.service; enabled; vendor preset: disabled)
     Active: active (running) since Wed 2025-11-19 17:25:21 MSK; 2 weeks 0 days ago
   Main PID: 4835 (cs1025)
      Tasks: 10 (limit: 618613)
     Memory: 267.0M
        CPU: 26min 10.722s
     CGroup: /vstorage.slice/vstorage-services.slice/vstorage-csd.nvmemhdo.1025.service
             └─ 4835 /usr/bin/csd -r /vstorage/11573292-5f6e-4650-a742-33291ff6f13f/data --log-dir /vstorage/11573292-5f6e-4650-a742-33291ff6f13f/data/logs --log-prefix cs>
```

</details>

**Логи сервиса CS:**    
/var/log/vstorage/skala-edz1/cs-\&lt;уникальный идентификатор сервиса\>/cs.log.zst  
для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless.   
var/log/vstorage/skala-edz1/cs-\&lt;уникальный идентификатор сервиса\>/fatal.log - содержит сообщения о критическом сбое в работе сервиса в текстовом формате.

**vstorage-mdsd**

```bash
systemctl status vstorage-mdsd.<имя кластера хранения>.*.service
```

***vstorage-mdsd.\&lt;имя кластера хранения\>.\*.service*** - сервис метаданных кластера хранения. Максимальное кол-во сервисов в одном сервере - 1. При большом кол-ве сервером &gt; 5, могут быть сервера не имеющие такого процесса.

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● vstorage-mdsd.nvmemhdo.1.service - vstorage-mdsd(/vstorage/096dc34b-d3ef-48c3-b179-6a34fcea671d/nvmemhdo)
     Loaded: loaded (/usr/lib/systemd/system/vstorage-mdsd.nvmemhdo.1.service; enabled; vendor preset: disabled)
     Active: active (running) since Wed 2025-11-19 17:25:21 MSK; 2 weeks 0 days ago
   Main PID: 4751 (mds1)
      Tasks: 13 (limit: 618613)
     Memory: 2.6G
        CPU: 1h 36min 55.935s
     CGroup: /vstorage.slice/vstorage-services.slice/vstorage-mdsd.nvmemhdo.1.service
             └─ 4751 /usr/bin/mdsd -r /vstorage/096dc34b-d3ef-48c3-b179-6a34fcea671d/nvmemhdo --log-dir /vstorage/096dc34b-d3ef-48c3-b179-6a34fcea671d/nvmemhdo/logs --log->
```

</details>

**Логи сервиса MDS:**   
/var/log/vstorage/skala-edz1/mds-\&lt;уникальный идентификатор сервиса\>/mds.log.zst  
для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless.   
/var/log/vstorage/skala-edz1/mds-\&lt;уникальный идентификатор сервиса\>/fatal.log - содержит сообщения о критическом сбое в работе сервиса в текстовом формате.

**NGINX**

```bash
systemctl status nginx.service
```

***nginx.service*** - сервис принимает клиентский трафик S3 на серверах хранения и маршрутизирует его на сервисы S3GW тенанта

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
nginx.service - The nginx HTTP and reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; vendor preset: disabled)
     Active: active (running) since Mon 2025-11-24 00:06:21 MSK; 1 week 3 days ago
    Process: 3140021 ExecStartPre=/usr/bin/rm -f /run/nginx.pid (code=exited, status=0/SUCCESS)
    Process: 3140023 ExecStartPre=/usr/sbin/nginx -t (code=exited, status=0/SUCCESS)
    Process: 3140024 ExecStart=/usr/sbin/nginx (code=exited, status=0/SUCCESS)
   Main PID: 3140025 (nginx)
      Tasks: 49 (limit: 618613)
     Memory: 275.5M
        CPU: 3h 28min 45.780s
     CGroup: /system.slice/nginx.service
             ├─ 3140025 "nginx: master process /usr/sbin/nginx"
```

</details>

## Визион - состояния кластера хранения

В UI СпектрS3 перейдите на вкладку "Мониторинг" → Dashboards МХД.О → МХД.О - Сводная информация

<details>
<summary>Пример вывода</summary>

&lt;!-- TODO(review): изображение 189210484.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

Обратить внимание на статус кластера, лицензию, свободное пространство, статусы сервисов CS/MDS

</details>

## Дополнительно

### Полезные скрипты

Скрипт find_ns.py <!-- TODO(review): в исходнике ссылка на вложение Confluence «189210476.py», не входившее в экспорт --> для вывода информации, какой сервис NS обслуживает конкретную корзину

**Пример**

```bash
python3 find_ns.py -V 0100000000000002 -p /mnt/vstorage/vols/ostor/control/bind.cfg.9 -b <имя корзины>

### Вывод: SVC found: svc 080000000000000e
```

Скрипт вывода равномерности распределения сервисов по узлам хранения, потенантно

<details>
<summary>Скрипт</summary>

```bash
#!/bin/bash
#
# Copyright (c) 2025, LLC "Cyberprotect". All rights reserved.
# This software is distributed under the terms and conditions of the Cyberprotect EULA: www.cyberprotect.ru/licensing
# Our contact details: Dolgoprudnenskoe sh. 3, Moscow, 127204

agent_status=$(ostor-ctl agent-status 2>/dev/null | grep -v ADDRS)
[ -z "$agent_status" ] && echo "should run on OSTOR cluster node (with ostor-agentd running)" && exit 1

vols=$(ostor-ctl get-config -V 2>/dev/null | grep -v VOL_ID | awk '{print $1}' | sed -r '/^\s*$/d')

for vol in $vols
do
    vol_agent_status=$(ostor-ctl agent-status -V $vol 2>/dev/null | grep -v ADDRS)
    nodes=$(echo "$vol_agent_status" | awk '{print $6}' | sort | uniq)
    echo -e "Volume $vol:\n"
    if [[ $vol == 02* ]] ; then
        out="HOST_ID OS FS\n"
        for node in $nodes
        do
            node_serv=$(echo "$vol_agent_status" | grep $node)
            os=$(echo "$node_serv" | grep "OS" | wc -l)
            fs=$(echo "$node_serv" | grep "FS" | wc -l)
            out="$out$node $os $fs\n"
        done
    else
        out="HOST_ID OS NS S3GW ACC\n"
        for node in $nodes
        do
            node_serv=$(echo "$vol_agent_status" | grep $node)
            os=$(echo "$node_serv" | grep "OS" | wc -l)
            ns=$(echo "$node_serv" | grep "NS" | wc -l)
            s3gw=$(echo "$node_serv" | grep "S3GW" | wc -l)
            acc=$(echo "$node_serv" | grep "ACC" | wc -l)
            out="$out$node $os $ns $s3gw $acc\n"
        done
    fi
    echo -e $out | column -t
    echo -e "\n"
done
```

<details>
<summary>Пример вывода</summary>

&lt;!-- TODO(review): изображение image-2025-11-20_18-37-27.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

</details>

</details>

### Процент зарезервированного дискового пространства (mds.alloc.fill\_margin)

:::warning

mds.alloc.fill\_margin - процент дискового пространства, зарезервированного для нужд работы CS;  
значение по умолчанию — 5%.

:::
**Просмотр установленного значения**

```bash
vstorage -c  <имя кластера хранения>  get-config | grep mds.alloc.fill_margin
```
