---
title: "Примеры неработающего кластера"
description: "Материал по машине МХД.О: примеры неработающего кластера."
sidebar_position: 110
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §11 исходника «copy_ Базовая диагностика кластера Хранения и S3.md»; проверить связность и заголовок -->

<details>
<summary>Кластер S3</summary>

**Получение информации о состоянии кластера**

```bash
ostor-ctl agent-status
```

```
TYPE             SVC_ID     STATUS      VER     UPTIME            HOST_ID            ADDRS
S3GW   80000000000000e8     ACTIVE        2       5522   0549cbf602c54a05   127.0.0.1:8009
S3GW   80000000000000e2     ACTIVE        2       5522   0549cbf602c54a05   127.0.0.1:8003
S3GW   80000000000000e1     ACTIVE        2       5522   0549cbf602c54a05   127.0.0.1:8002
S3GW   80000000000000e0     ACTIVE        2       5522   0549cbf602c54a05   127.0.0.1:8001
S3GW   80000000000000df     ACTIVE        2       5522   0549cbf602c54a05   127.0.0.1:8000
S3GW   80000000000000de      UNKWN        2        119   03bcf9b1ccea4e03
S3GW   80000000000000dd      UNKWN        2        119   03bcf9b1ccea4e03
S3GW   80000000000000dc      UNKWN        2        119   03bcf9b1ccea4e03
S3GW   80000000000000db      UNKWN        2        119   03bcf9b1ccea4e03
S3GW   80000000000000da      UNKWN        2        119   03bcf9b1ccea4e03
S3GW   80000000000000ba     ACTIVE        2       5471   041c4d5a107e4204   127.0.0.1:8003
S3GW   80000000000000b9     ACTIVE        2       5471   041c4d5a107e4204   127.0.0.1:8002
S3GW   80000000000000b8     ACTIVE        2       5471   041c4d5a107e4204   127.0.0.1:8001
S3GW   80000000000000b7     ACTIVE        2       5471   041c4d5a107e4204   127.0.0.1:8000
 ACC   40000000000000b6     ACTIVE        2       5495   01fb9087995f4901   10.1.151.33:43077
  OS   10000000000000a1      UNKWN        2       1529   03bcf9b1ccea4e03
  OS   10000000000000a0     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:35615
  OS   100000000000009f     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:35325
  OS   100000000000009e     ACTIVE        2       5495   01fb9087995f4901  10.1.151.33:34121
  OS   100000000000009d     ACTIVE        2       5471   041c4d5a107e4204  10.1.151.36:45033
  OS   100000000000009c     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:37815
  OS   100000000000009b     ACTIVE        2        120   02da7f9b4a2a4d02  10.1.151.34:42141
  OS   100000000000009a     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:37323
  OS   1000000000000099      UNKWN        2       1535   03bcf9b1ccea4e03
  OS   1000000000000098     ACTIVE        2       5471   041c4d5a107e4204  10.1.151.36:34773
  OS   1000000000000097      UNKWN        2       1532   03bcf9b1ccea4e03
  OS   1000000000000096     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:36287
  OS   1000000000000091     ACTIVE        2       5522   0549cbf602c54a05  10.1.151.37:35933
  OS   1000000000000090     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:33547
  OS   100000000000008f      UNKWN        2       1535   03bcf9b1ccea4e03
  OS   1000000000000081      UNKWN        2       1532   03bcf9b1ccea4e03
  OS   1000000000000075      UNKWN        2       1535   03bcf9b1ccea4e03
  OS   1000000000000074     ACTIVE        2       5495   01fb9087995f4901  10.1.151.33:40437
  OS   1000000000000073     ACTIVE        2       5471   041c4d5a107e4204  10.1.151.36:34031
  OS   1000000000000072     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:40841
  OS   1000000000000071     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:44679
  OS   1000000000000070     ACTIVE        2       5495   01fb9087995f4901  10.1.151.33:44495
  OS   100000000000006f      UNKWN        2       1529   03bcf9b1ccea4e03
  OS   100000000000006e     ACTIVE        2       5471   041c4d5a107e4204  10.1.151.36:34283
  OS   100000000000006d     ACTIVE        2       5522   0549cbf602c54a05  10.1.151.37:38263
  OS   100000000000006c     ACTIVE        2       5495   01fb9087995f4901  10.1.151.33:46627
  OS   100000000000006b      UNKWN        2       1535   03bcf9b1ccea4e03
  OS   100000000000006a     ACTIVE        2       5522   0549cbf602c54a05  10.1.151.37:41855
  OS   1000000000000069     ACTIVE        2       5495   01fb9087995f4901  10.1.151.33:40715
  OS   1000000000000060     ACTIVE        2       5522   0549cbf602c54a05  10.1.151.37:37861
  OS   100000000000005f     FAILED        2       5495   01fb9087995f4901  10.1.151.33:34895
  OS   100000000000005e     ACTIVE        2       5495   01fb9087995f4901  10.1.151.33:40431
  OS   1000000000000042      UNKWN        2       1532   03bcf9b1ccea4e03
  NS   0800000000000033      UNKWN        2       1532   03bcf9b1ccea4e03
  NS   0800000000000032     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:38681
  NS   0800000000000031     ACTIVE        2       5471   041c4d5a107e4204  10.1.151.36:36183
  NS   0800000000000030      UNKWN        2       1532   03bcf9b1ccea4e03
  NS   080000000000002f     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:37245
  NS   080000000000002e     ACTIVE        2       5471   041c4d5a107e4204  10.1.151.36:34611
  NS   080000000000002d     ACTIVE        2       5471   041c4d5a107e4204  10.1.151.36:41341
  NS   080000000000002c      UNKWN        2       1535   03bcf9b1ccea4e03
  NS   080000000000002b     ACTIVE        2       5522   0549cbf602c54a05  10.1.151.37:43975
  NS   080000000000002a     ACTIVE        2       5495   01fb9087995f4901  10.1.151.33:44171
  NS   0800000000000029      UNKWN        2       1529   03bcf9b1ccea4e03
  NS   0800000000000028     ACTIVE        2       5522   0549cbf602c54a05  10.1.151.37:36167
  NS   0800000000000027     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:34193
  NS   0800000000000026      UNKWN        2       1529   03bcf9b1ccea4e03
  NS   0800000000000004      UNKWN        2       1529   03bcf9b1ccea4e03
  NS   0800000000000003     ACTIVE        2       5522   0549cbf602c54a05  10.1.151.37:33307
  NS   0800000000000002     ACTIVE        2        119   02da7f9b4a2a4d02  10.1.151.34:43805
```

В приведенном примере статуса кластера в состоянии аварии.

Сервер "10.1.151.35 - ID 03bcf9b1ccea4e03" недоступен. Столбец "STATUS" имеет значение "UNKWN"

Сервер "10.1.151.33 01fb9087995f4901" содержит поврежденный сервис "100000000000005f". Столбец "STATUS" имеет значение "FAILED"

</details>

<details>
<summary>Кластер хранения</summary>

**Получение статуса кластера хранения**

```bash
vstorage -c <Имя кластера, пример skala-edz1> top
```

```
Cluster 'mhdo': degraded
Space: [OK] allocatable 2.90TB (+85.8TB unlicensed) of 93.7TB, free 2.90TB of 3TB
MDS nodes: 4 of 5, epoch uptime: 16h 21m
CS nodes:  31 of 60 (30 avail, 29 inactive, 0 offline)
License: ACTIVE (expiration: 01/01/2100, capacity: 3TB, used: 100GB)
Replication:  1 norm,  1 limit
Chunks: [Warning] 2718 (96%) healthy,  0 (0%) degraded,  97 (3%) urgent,  0 (0%) blocked,
             0 (0%) offline,  0 (0%) replicating,
             0 (0%) overcommitted,  381 (13%) deleting,  29 (1%) void
IO:       read     0B/s (  0ops/s), write     0B/s (  0ops/s)

MDSID STATUS   %CTIME   COMMITS   %CPU    MEM   UPTIME HOST
    2 avail      0.0%       0/s   0.0%   190m   8d 13h 10.1.151.66:2510
M   3 avail      0.0%       1/s   0.2%   190m   8d 13h 10.1.151.67:2510
    4 avail      0.0%       0/s   0.2%   188m   8d 13h 10.1.151.68:2510
    5 avail      0.0%       1/s   0.2%   188m   8d 13h 10.1.151.69:2510 
    6 unavail     N/A       N/A    N/A    N/A      N/A 10.1.151.65:2510

  CSID STATUS       SPACE  AVAIL IOWAIT  SWAIT IOLAT(ms)  SLAT(ms) QDEPTH        RMW       JRMW     READ    WRITE     RD_OPS     WR_OPS    MAP_OPS       SYNC   DATASYNC HOST
  1031 inactive    1.63TB 1.54TB    30%    11%  0.77/120  0.68/119    0.8     0ops/s     0ops/s   102B/s 17.1MB/s     0ops/s   842ops/s    20ops/s     0ops/s   749ops/s 10.1.151.65
  1032 inactive    1.63TB 1.54TB    19%     0%    0.69/3    0.27/1    0.3     0ops/s     0ops/s   204B/s 10.5MB/s     0ops/s   452ops/s    21ops/s     0ops/s   420ops/s 10.1.151.65
  1033 inactive    1.63TB 1.54TB    16%     0%   0.83/11    0.29/2    0.3     0ops/s     0ops/s     0B/s   10MB/s     0ops/s   376ops/s    16ops/s     0ops/s   337ops/s 10.1.151.65
  1034 inactive    1.63TB 1.54TB    26%     9%   0.68/73   0.46/73    0.5     0ops/s     0ops/s   102B/s 15.8MB/s     0ops/s   665ops/s    19ops/s     0ops/s   575ops/s 10.1.151.65
  1036 inactive    1.63TB 1.54TB    22%     8%   0.63/19   0.38/17    0.4     0ops/s     0ops/s   204B/s   16MB/s     0ops/s   591ops/s    21ops/s     0ops/s   495ops/s 10.1.151.65
  1037 inactive    1.63TB 1.54TB    30%    14%   0.92/12    0.48/8    1.1     0ops/s     0ops/s   102B/s 28.1MB/s     0ops/s    1Kops/s    18ops/s     0ops/s   728ops/s 10.1.151.65
  1038 inactive    1.63TB 1.54TB    31%    10%   0.83/70   0.41/62    0.8     0ops/s     0ops/s   204B/s 18.5MB/s     0ops/s   833ops/s    24ops/s     0ops/s   738ops/s 10.1.151.65
  1039 inactive    1.63TB 1.54TB    32%     9%    0.68/7    0.46/5    0.7     0ops/s     0ops/s   307B/s 19.7MB/s     0ops/s   950ops/s    19ops/s     0ops/s   831ops/s 10.1.151.65
  1040 inactive    1.63TB 1.54TB     0%     0%    0.33/1    0.28/0    0.0     0ops/s     0ops/s   22KB/s   16KB/s     0ops/s     2ops/s     1ops/s     0ops/s     3ops/s 10.1.151.65
  1041 inactive    1.63TB 1.54TB     0%     0%    0.50/3    0.65/1    0.0     0ops/s     0ops/s   102B/s   20KB/s     0ops/s     2ops/s     1ops/s     0ops/s     3ops/s 10.1.151.65
  1042 inactive    1.63TB 1.54TB     0%     0%    0.34/1    1.51/5    0.0     0ops/s     0ops/s   22KB/s   21KB/s     0ops/s     2ops/s     2ops/s     0ops/s     3ops/s 10.1.151.65
  1114 inactive     821GB  775GB     3%     0%    0.18/1    0.05/0    0.0     0ops/s     0ops/s     0B/s 4.80MB/s     0ops/s   229ops/s     9ops/s     0ops/s   213ops/s 10.1.151.65
... (rows 1-12 of 60)
    CLID   LEASES     READ    WRITE     RD_OPS     WR_OPS     FSYNCS IOLAT(ms) HOST
  109206    0/537     0B/s    1KB/s     0ops/s     0ops/s     0ops/s    0.48/0 10.1.151.67
   10692    0/571     0B/s   819B/s     0ops/s     0ops/s     0ops/s    0.47/0 10.1.151.69
   10694      0/0     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.68
   10644    0/386     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.66
   10642      0/0     0B/s     0B/s     0ops/s     0ops/s     0ops/s       0/0 10.1.151.65

TIME               SYS SEV MESSAGE
29-07-24 17:12:39  MON INF MDS#36 was stopped: re-synchronized with #35
29-07-24 17:12:40  MON INF MDS#36 was started
30-07-24 09:30:54  MDS WRN CS#1131, CS#1070, CS#1065, CS#1068, CS#1073, CS#1063, CS#1064, CS#1071 are inactive
30-07-24 09:30:54  MDS INF Replication started, 21 chunk(s) are queued
30-07-24 09:30:55  MDS WRN CS#1066, CS#1116 are inactive
30-07-24 09:30:56  MDS WRN CS#1132, CS#1067, CS#1061, CS#1072, CS#1062, CS#1069 are inactive
30-07-24 09:30:57  MDS WRN CS#1037, CS#1115, CS#1032, CS#1042, CS#1114, CS#1038, CS#1033, CS#1036 are inactive
30-07-24 09:30:58  MDS WRN CS#1034, CS#1039, CS#1031 are inactive
30-07-24 09:30:59  MDS WRN CS#1041, CS#1040 are inactive
30-07-24 09:31:03  MDS WRN The cluster is degraded with 31 active, 29 inactive, 0 offline CS
30-07-24 09:31:04  CLN WRN IO requests on client #109206 serviced more than 8000 ms
30-07-24 09:31:15  JRN WRN MDS#36 (10.1.151.65:2510) lags behind for more then 2506 rounds (slow?)
30-07-24 09:31:20  CLN WRN IO requests on client #10644 serviced more than 8000 ms
30-07-24 09:31:23  CLN WRN IO requests on client #10692 serviced more than 8000 ms
30-07-24 09:31:24  CLN WRN IO requests on client #109206 serviced more than 8000 ms
30-07-24 09:31:35  CLN WRN IO requests on client #10644 serviced more than 8000 ms
30-07-24 09:31:38  CLN WRN IO requests on client #10692 serviced more than 8000 ms
30-07-24 09:31:39  CLN WRN IO requests on client #109206 serviced more than 8000 ms
30-07-24 09:31:48  CLN WRN IO requests on client #10692 serviced more than 8000 ms
30-07-24 09:32:43  JRN WRN MDS#36 (192.168.10.14:2510) is inactive for 120 sec
```

MDS nodes: 4 of 5, epoch uptime: 16h 21m - количество сервером с ролью MDS снизилось

CS nodes:  31 of 60 (30 avail, 29 inactive, 0 offline) - 29 сервисов CS перешли в статус "inactive"(недоступны в промежутке от 10 сек. до 5 минут; в случае недоступности более 5 мин. - статус измениться на "offline")  
  
Chunks: \[Warning\] 2718 (96%) healthy,  0 (0%) degraded,  97 (3%) urgent,  0 (0%) blocked, - Процентное отношение фрагментов "97 (3%)", число реплик у которых приближается к минимальному числу реплик  
             0 (0%) offline,  0 (0%) replicating,  
             0 (0%) overcommitted,  381 (13%) deleting,  29 (1%) void - Процентное отношение фрагментов "29 (1%)", которые имеют одну или несколько реплик с неясным статусом

   CSID STATUS       SPACE  AVAIL IOWAIT  SWAIT IOLAT(ms)  SLAT(ms) QDEPTH        RMW       JRMW     READ    WRITE     RD\_OPS     WR\_OPS    MAP\_OPS       SYNC   DATASYNC HOST  
  1031 inactive    1.63TB 1.54TB    30%    11%  0.77/120  0.68/119    0.8     0ops/s     0ops/s   102B/s 17.1MB/s     0ops/s   842ops/s    20ops/s     0ops/s   749ops/s 10.1.151.65- Статус сервиса CS имеет значение "inactive"  
  1032 inactive    1.63TB 1.54TB    19%     0%    0.69/3    0.27/1    0.3     0ops/s     0ops/s   204B/s 10.5MB/s     0ops/s   452ops/s    21ops/s     0ops/s   420ops/s 10.1.151.65- Статус сервиса CS имеет значение "inactive"  
  1033 inactive    1.63TB 1.54TB    16%     0%   0.83/11    0.29/2    0.3     0ops/s     0ops/s     0B/s   10MB/s     0ops/s   376ops/s    16ops/s     0ops/s   337ops/s 10.1.151.65 - Статус сервиса CS имеет значение "inactive"

</details>
