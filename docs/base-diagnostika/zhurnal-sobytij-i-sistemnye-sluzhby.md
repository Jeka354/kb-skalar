---
title: "Проверка журнала событий, системных служб и логов кластера S3"
description: "Работа с журналом событий кластера, проверка системных служб серверов «Хранилище» и «Шлюз S3», файлы логов сервисов."
sidebar_position: 90
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §2, §3, §4 исходника «copy_ Базовая диагностика кластера Хранения и S3.md»; проверить связность и заголовок -->

### Работа с журналом событий

**Просмотр журнала событий кластера хранения**

```bash
vstorage -c <Имя кластера, пример skala-edz1> get-event | tail
```

:::warning

Дополнительные ключи для работы с get-event

```
vstorage -c \&lt;Имя кластера, пример skala-edz1\> get-event -D | tail  - Выдаст список событий за последний день  
vstorage -c \&lt;Имя кластера, пример skala-edz1\> get-event -W | tail  - Выдаст список событий за последнюю неделю  
vstorage -c \&lt;Имя кластера, пример skala-edz1\> get-event -M | tail  - Выдаст список событий за последний месяц
```

:::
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

**Просмотр журнала событий кластера s3**

```bash
ostor-ctl log | tail
```

```
11-06-24 00:01:56 added host 1fb9087995f4901 name=10.1.151.33:2530 cluster=vstorage://skala-edz1/vols/ostor roles=1
11-06-24 00:01:57 added host 2da7f9b4a2a4d02 name=10.1.151.34:2530 cluster=vstorage://skala-edz1/vols/ostor roles=1
11-06-24 00:01:57 added host 3bcf9b1ccea4e03 name=10.1.151.35:2530 cluster=vstorage://skala-edz1/vols/ostor roles=1
11-06-24 00:01:58 added host 41c4d5a107e4204 name=10.1.151.36:2530 cluster=vstorage://skala-edz1/vols/ostor roles=1
11-06-24 00:01:58 added host 549cbf602c54a05 name=10.1.151.37:2530 cluster=vstorage://skala-edz1/vols/ostor roles=1
11-06-24 00:33:11 added volume nr=80
11-06-24 00:33:11 added service svc_id=4000000000000052 vol_id=0100000000000002 path=vstorage://skala-edz1/vols/ostor/0100000000000002/services/4000000000000052
11-06-24 00:33:12 added service svc_id=8000000000000061 vol_id=0100000000000002 path=svc://02da7f9b4a2a4d02/?address=127.0.0.1:8006
11-06-24 00:33:12 added service svc_id=8000000000000062 vol_id=0100000000000002 path=svc://02da7f9b4a2a4d02/?address=127.0.0.1:8007
11-06-24 00:33:13 added service svc_id=8000000000000063 vol_id=0100000000000002 path=svc://03bcf9b1ccea4e03/?address=127.0.0.1:8000
11-06-24 00:33:13 added service svc_id=8000000000000064 vol_id=0100000000000002 path=svc://03bcf9b1ccea4e03/?address=127.0.0.1:8001
11-06-24 00:33:13 added service svc_id=8000000000000065 vol_id=0100000000000002 path=svc://03bcf9b1ccea4e03/?address=127.0.0.1:8002
11-06-24 00:33:13 added service svc_id=8000000000000066 vol_id=0100000000000002 path=svc://03bcf9b1ccea4e03/?address=127.0.0.1:8003
11-06-24 00:33:16 update cluster_version=2
```

### Проверка работоспособности системных служб

### Сервер с ролью "Хранилище"

**systemctl status ostor-cfgd.service** - сервис позволяет конфигурировать кластер s3 через утилиту ostor. Его остановка не приводит к остановке работы настроенного кластера s3 и его тенантов.

<details>
<summary>Пример вывода штатно работающей службы</summary>

- ostor-cfgd.service - Object storage configuration service

     Loaded: loaded (/usr/lib/systemd/system/ostor-cfgd.service; enabled; vendor preset: disabled)

     Active: active (running) since Thu 2024-07-11 04:19:54 MSK; 1 weeks 4 days ago

   Main PID: 17693 (ostorcfg-servic)

      Tasks: 11 (limit: 629145)

     Memory: 87.1M

        CPU: 5min 39.269s

     CGroup: /vstorage.slice/vstorage-ostor.slice/ostor-cfgd.service

             └─17693 /usr/bin/ostorcfg-service -r /var/lib/ostor/configuration --log-dir /var/log/ostor/ --log-prefix ostorcfgd --log-compression zst

Jul 11 04:19:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) systemd\[1\]: Started Object storage configuration service.

Jul 11 04:19:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) ostorcfg-service\[17693\]: 2024-07-11 04:19:54.503: ERROR (log.c:2394): REC len 0/450

Jul 11 04:19:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) ostorcfg-service\[17693\]: 2024-07-11 04:19:54.503: ERROR (log.c:1762): truncate log at 61065538

</details>

**systemctl status ostor-agentd.service** - сервис управляет системным ролями s3: OS, NS,ACC,S3GW. Его остановка приведет к отказу в обслуживании клиентов s3 на сервере.

<details>
<summary>Пример вывода штатно работающей службы</summary>

- ostor-agentd.service - Object storage host agent service

     Loaded: loaded (/usr/lib/systemd/system/ostor-agentd.service; enabled; vendor preset: disabled)

     Active: active (running) since Thu 2024-07-11 04:19:54 MSK; 1 weeks 4 days ago

   Main PID: 17757 (ostor-agent)

      Tasks: 1098 (limit: 629145)

     Memory: 400.6G

        CPU: 13h 3min 36.499s

     CGroup: /vstorage.slice/vstorage-ostor.slice/ostor-agentd.service

             ├─17757 /usr/bin/ostor-agent

             ├─17763 /usr/bin/ostor-s3gw -r /var/lib/ostor/local/ -V 100000000000002 -i 800000000000005a --log-dir /var/log/ostor --log-prefix S3GW-800000000000005a --log-compression=zst  -d 7 -O address=127.0.0.1:8007  -L 30x100M

             ├─17781 /usr/bin/ostor-os -r /mnt/vstorage/vols/ostor/0100000000000002 -V 100000000000002 -i 100000000000002e --log-dir /var/log/ostor --log-prefix OS-100000000000002e --log-compression=zst  -d 7 -A 10.1.151.33 -C 0 -L 30x1>

             ├─17782 /usr/bin/ostor-ns -r /mnt/vstorage/vols/ostor/0100000000000002 -V 100000000000002 -i 800000000000027 --log-dir /var/log/ostor --log-prefix NS-0800000000000027 --log-compression=zst  -d 7 -A 10.1.151.33  -L 30x100M

             └─18395 /usr/bin/ostor-replicator -r /mnt/vstorage/vols/ostor/0100000000000002 -V 100000000000002 -i 800000000000005 -c 4 --log-dir /var/log/ostor --log-prefix GR-800000000000005 --log-compression zst  -d 7 -L 5x64M

Jul 11 04:19:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) systemd\[1\]: Starting Object storage host agent service...

Jul 11 04:19:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) ostor-agentd\[17666\]: Starting ostor-agentd: \[  ОК  \]

Jul 11 04:19:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) systemd\[1\]: ostor-agentd.service: Can't open PID file /run/ostor/0000000000000000.pid (yet?) after start: Operation not permitted

Jul 11 04:19:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) systemd\[1\]: Started Object storage host agent service.

</details>

**systemctl status s3gateway-ostor-server.service** - компонент "Шлюза S3", предназначен для управления серверами с ролью "Сервер хранения". Его остановка приведет к невозможности конфигурировать конкретный сервер в кластере s3

<details>
<summary>Пример вывода штатно работающей службы</summary>

- s3gateway-ostor-server.service - S3OstorServerUnit

     Loaded: loaded (/etc/systemd/system/s3gateway-ostor-server.service; enabled; vendor preset: disabled)

     Active: active (running) since Thu 2024-07-11 04:19:43 MSK; 1 weeks 4 days ago

   Main PID: 3694 (s3ostor-server)

      Tasks: 92 (limit: 629145)

     Memory: 759.2M

        CPU: 5h 38min 4.846s

     CGroup: /system.slice/s3gateway-ostor-server.service

             └─3694 /usr/bin/s3ostor-server

Jul 22 08:53:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) shaman\[2015852\]: time="2024-07-22T08:53:54.066355848+03:00" level=info msg="Connected to master MDS [5@10.1.151.69:2511](mailto:5@10.1.151.69:2511), id=3578633" component=vstorage instance\_id=bcef60

Jul 22 08:53:54 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) shaman\[2015852\]: time="2024-07-22T08:53:54.089118453+03:00" level=info msg="exited with code 0"

Jul 22 08:54:24 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) shaman\[2015892\]: time="2024-07-22T08:54:24.075194102+03:00" level=info msg="started with args \[stat\]"

Jul 22 08:54:27 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) shaman\[2015918\]: time="2024-07-22T08:54:27.255252289+03:00" level=info msg="\[auth\_simple\] set cluster name to skala-edz1" component=vstorage instance\_id=bcef60

Jul 22 08:54:27 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) shaman\[2015918\]: time="2024-07-22T08:54:27.25866365+03:00" level=info msg="Connected to master MDS [5@10.1.151.69:2511](mailto:5@10.1.151.69:2511), id=3578642" component=vstorage instance\_id=bcef60

Jul 22 08:54:27 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) shaman\[2015918\]: time="2024-07-22T08:54:27.281488649+03:00" level=info msg="exited with code 0"

</details>

**systemctl status vstorage-csd.\&lt;имя кластера хранения\>.\*.service** - каждый из процессов systemd является отдельным сервисом CS. Остановка одного процесса приводит к неработающему одному сервису CS

<details>
<summary>Пример вывода штатно работающей службы</summary>

- vstorage-csd.skala-edz1.1233.service - vstorage-csd(/vstorage/8ae66206-3ade-4d9a-b068-bdc45383dd44/data)

     Loaded: loaded (/usr/lib/systemd/system/vstorage-csd.skala-edz1.1233.service; enabled; vendor preset: disabled)

     Active: active (running) since Thu 2024-07-11 18:08:11 MSK; 1 weeks 3 days ago

    Process: 166248 ExecStart=/usr/libexec/vstorage/vstorage-service start $CLUSTER $DAEMON $DAEMON\_DIR $PIDFILE (code=exited, status=0/SUCCESS)

    Process: 170873 ExecStartPost=/usr/libexec/vstorage/vstorage-service report $CLUSTER $DAEMON $DAEMON\_DIR -i was started (code=exited, status=0/SUCCESS)

   Main PID: 169390 (cs1233)

      Tasks: 5 (limit: 629145)

     Memory: 90.7M

        CPU: 13min 33.038s

     CGroup: /vstorage.slice/vstorage-services.slice/vstorage-csd.skala-edz1.1233.service

             └─169390 /usr/bin/csd -r /vstorage/8ae66206-3ade-4d9a-b068-bdc45383dd44/data --log-dir /vstorage/8ae66206-3ade-4d9a-b068-bdc45383dd44/data/logs --log-prefix cs --log-compression zst -u vstorage

Jul 11 18:08:10 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) systemd\[1\]: Starting vstorage-csd(/vstorage/8ae66206-3ade-4d9a-b068-bdc45383dd44/data)...

Jul 11 18:08:10 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) vstorage-service\[166248\]: Starting cs service [skala-edz1:/vstorage/8ae66206-3ade-4d9a-b068-bdc45383dd44/data](http://skala-edz1/vstorage/8ae66206-3ade-4d9a-b068-bdc45383dd44/data)

Jul 11 18:08:10 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) vstorage-service\[166248\]: cs started with pid 169390

Jul 11 18:08:11 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) systemd\[1\]: Started vstorage-csd(/vstorage/8ae66206-3ade-4d9a-b068-bdc45383dd44/data).

</details>

**systemctl status vstorage-mdsd.\&lt;имя кластера хранения\>.\*.service** - сервис метаданных кластера хранения. Максимальное кол-во сервисов в одном сервере - 1. При большом кол-ве сервером &gt; 5, могут быть сервера не имеющие такого процесса.

<details>
<summary>Пример вывода штатно работающей службы</summary>

- vstorage-mdsd.skala-edz1.1.service - vstorage-mdsd(/vstorage/28eb3fcc-d8a6-45f3-b5d0-d7a6c471fc8c/skala-edz1)

     Loaded: loaded (/usr/lib/systemd/system/vstorage-mdsd.skala-edz1.1.service; enabled; vendor preset: disabled)

     Active: active (running) since Thu 2024-07-11 04:19:49 MSK; 1 weeks 4 days ago

   Main PID: 14398 (mds1)

      Tasks: 13 (limit: 629145)

     Memory: 10.7G

        CPU: 2h 29min 57.860s

     CGroup: /vstorage.slice/vstorage-services.slice/vstorage-mdsd.skala-edz1.1.service

             └─14398 /usr/bin/mdsd -r /vstorage/28eb3fcc-d8a6-45f3-b5d0-d7a6c471fc8c/skala-edz1 --log-dir /vstorage/28eb3fcc-d8a6-45f3-b5d0-d7a6c471fc8c/skala-edz1/logs --log-prefix mds --log-compression zst -u vstorage

Jul 11 04:19:43 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) systemd\[1\]: Starting vstorage-mdsd(/vstorage/28eb3fcc-d8a6-45f3-b5d0-d7a6c471fc8c/skala-edz1)...

Jul 11 04:19:43 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) vstorage-service\[6995\]: Starting mds service [skala-edz1:/vstorage/28eb3fcc-d8a6-45f3-b5d0-d7a6c471fc8c/skala-edz1](http://skala-edz1/vstorage/28eb3fcc-d8a6-45f3-b5d0-d7a6c471fc8c/skala-edz1)

Jul 11 04:19:43 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) vstorage-service\[6995\]: mds started with pid 14398

Jul 11 04:19:49 [pplss-s3ru-edz-01-01.delta.sbrf.ru](http://pplss-s3ru-edz-01-01.delta.sbrf.ru) systemd\[1\]: Started vstorage-mdsd(/vstorage/28eb3fcc-d8a6-45f3-b5d0-d7a6c471fc8c/skala-edz1).

</details>

**systemctl status nginx.service** - сервис принимает клиентский трафик S3 на серверах хранения и маршрутизирует его на сервисы S3GW тенанта

<details>
<summary>Пример вывода штатно работающей службы</summary>

- nginx.service - The nginx HTTP and reverse proxy server

     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; vendor preset: disabled)

     Active: active (running) since Tue 2024-06-11 00:09:00 MSK; 1 weeks 1 days ago

    Process: 29599 ExecStartPre=/usr/bin/rm -f /run/nginx.pid (code=exited, status=0/SUCCESS)

    Process: 29601 ExecStartPre=/usr/sbin/nginx -t (code=exited, status=0/SUCCESS)

    Process: 29603 ExecStart=/usr/sbin/nginx (code=exited, status=0/SUCCESS)

    Process: 156318 ExecReload=/usr/sbin/nginx -s reload (code=exited, status=0/SUCCESS)

   Main PID: 29604 (nginx)

      Tasks: 193 (limit: 629145)

     Memory: 231.8M

        CPU: 28.198s

     CGroup: /system.slice/nginx.ser

</details>

### Сервер с ролью "Шлюз s3"

**systemctl status s3gateway-control-server.service** - сервис обеспечивает работу API запросов к панели управления "Шлюз S3". В случае его неработоспособности web интерфейс "Шлюз S3" недоступен, влияние на трафик от клиентов s3 не оказывает

<details>
<summary>Пример вывода штатно работающей службы</summary>

- s3gateway-control-server.service - S3ControlServerUnit

     Loaded: loaded (/usr/lib/systemd/system/s3gateway-control-server.service; enabled; vendor preset: disabled)

     Active: active (running) since Wed 2024-06-19 12:32:40 MSK; 1h 44min ago

   Main PID: 680533 (s3control-serve)

      Tasks: 26 (limit: 308861)

     Memory: 16.1M

        CPU: 794ms

     CGroup: /system.slice/s3gateway-control-server.service

             └─680533 /usr/bin/s3control-server --cfg\_path=/opt/skala-r/s3gateway/s3gateway.config.json

июн 19 14:00:56 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) s3control-server\[680533\]: 2024/06/19 14:00:56 GET /s3gateway/api/rights 24.779µs

июн 19 14:00:56 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) s3control-server\[680533\]: 2024/06/19 14:00:56 \[[pplss-s3ru-edz-01-a.delta.sbrf.ru/FwRq1A5cVi-000067](http://pplss-s3ru-edz-01-a.delta.sbrf.ru/FwRq1A5cVi-000067)\] >

июн 19 14:16:33 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) s3control-server\[680533\]: 2024/06/19 14:16:33 GET /s3gateway/api/rights 25.46µs

июн 19 14:16:40 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) s3control-server\[680533\]: 2024/06/19 14:16:40 \[[pplss-s3ru-edz-01-a.delta.sbrf.ru/FwRq1A5cVi-000070](http://pplss-s3ru-edz-01-a.delta.sbrf.ru/FwRq1A5cVi-000070)\] >

июн 19 14:16:40 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) s3control-server\[680533\]: 2024/06/19 14:16:40 GET /start 35.673µs

</details>

**systemctl status s3gateway-proxy-server.service** - сервис обеспечивает работу взаимодействие клиентов S3 и серверов хранения. Не работоспособность этого сервиса приводит к отказу в обслуживании клиентского трафика s3(подключение s3 клиентов -недоступно)

<details>
<summary>Пример вывода штатно работающей службы</summary>

- s3gateway-proxy-server.service - S3ProxyServerUnit

     Loaded: loaded (/usr/lib/systemd/system/s3gateway-proxy-server.service; enabled; vendor preset: disabled)

     Active: active (running) since Tue 2024-06-11 13:16:40 MSK; 1 weeks 1 days ago

   Main PID: 609779 (s3proxy-server)

      Tasks: 35 (limit: 308861)

     Memory: 84.6M

        CPU: 6min 41.273s

     CGroup: /system.slice/s3gateway-proxy-server.service

             └─609779 /usr/bin/s3proxy-server --cfg\_path=/opt/skala-r/s3gateway/s3gateway.config.json --addr=:443

июн 19 14:16:10 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) s3proxy-server\[609779\]: INFO        2024/06/19 14:16:10 request error, get user error: no rows in re>

июн 19 14:16:15 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) s3proxy-server\[609779\]: INFO        2024/06/19 14:16:15 request error, get user error: no rows in re>

</details>

**systemctl status s3gateway-compression-server.service** - сервис выполняет компрессию и декомпрессию сохраняемых объектов в корзины s3 с включенной компрессией. В случае неработоспособности сервиса операции над сжатыми или сжимаемыми объектами будут заканчиваться ошибками, при этом с корзинами где отсутствует сжатие можно будет продолжать работать

<details>
<summary>Пример вывода штатно работающей службы</summary>

- s3gateway-compression-server.service - S3CMPServerUnit

     Loaded: loaded (/usr/lib/systemd/system/s3gateway-compression-server.service; enabled; vendor preset: disabled)

     Active: active (running) since Tue 2024-06-04 12:00:00 MSK; 2 weeks 1 days ago

   Main PID: 526089 (s3cmp-server)

      Tasks: 21 (limit: 308861)

     Memory: 13.7M

        CPU: 32.053s

     CGroup: /system.slice/s3gateway-compression-server.service

             └─526089 /usr/bin/s3cmp-server --cfg\_path=/opt/skala-r/s3gateway/s3gateway.config.json

июн 04 12:00:00 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) systemd\[1\]: Started S3CMPServerUnit.

июн 04 12:00:00 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) taskset\[526089\]: INFO        2024/06/04 12:00:00 Metrics server listening at: :7001

июн 04 12:00:00 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) taskset\[526089\]: INFO        2024/06/04 12:00:00 grpc server listening at: localhost:5001

</details>

**systemctl status nginx.service** - сервис обеспечивает работу web интерфейса панели управления. В случае остановки сервиса, будет невозможно подключиться к панели управления "Шлюз S3". Не оказывает влияние на пользовательский трафик сервиса S3

<details>
<summary>Пример вывода штатно работающей службы</summary>

- nginx.service - The nginx HTTP and reverse proxy server

     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; vendor preset: disabled)

     Active: active (running) since Tue 2024-06-11 00:09:00 MSK; 1 weeks 1 days ago

    Process: 29599 ExecStartPre=/usr/bin/rm -f /run/nginx.pid (code=exited, status=0/SUCCESS)

    Process: 29601 ExecStartPre=/usr/sbin/nginx -t (code=exited, status=0/SUCCESS)

    Process: 29603 ExecStart=/usr/sbin/nginx (code=exited, status=0/SUCCESS)

    Process: 156318 ExecReload=/usr/sbin/nginx -s reload (code=exited, status=0/SUCCESS)

   Main PID: 29604 (nginx)

      Tasks: 193 (limit: 629145)

     Memory: 231.8M

        CPU: 28.198s

     CGroup: /system.slice/nginx.ser

</details>

**systemctl status haproxy.service** - выступает в качестве балансировщика пользовательского трафика S3 сервиса. В случае остановки сервиса, пользовательский трафик не будет направлен на сервера хранения и приведет к недоступности сервиса S3 для клиентов.

<details>
<summary>Пример вывода штатно работающей службы</summary>

- haproxy.service - HAProxy Load Balancer

     Loaded: loaded (/usr/lib/systemd/system/haproxy.service; enabled; vendor preset: disabled)

     Active: active (running) since Mon 2024-06-10 22:02:48 MSK; 1 weeks 1 days ago

    Process: 603383 ExecStartPre=/usr/sbin/haproxy -f $CONFIG -f $CFGDIR -c -q $OPTIONS (code=exited, status=0/SUCCESS)

   Main PID: 603385 (haproxy)

      Tasks: 17 (limit: 308861)

     Memory: 26.4M

        CPU: 5min 58.194s

</details>

**systemctl status keepalived.service** - сервис реализует протокол VRRP, предназначен для обеспечения высокой доступности сервиса "Шлюз S3". В случае неработоспособности сервиса, возможны проблемы с обработкой отказа одного из узлов с ролью "Шлюз S3"

<details>
<summary>Пример вывода штатно работающей службы</summary>

- keepalived.service - LVS and VRRP High Availability Monitor

     Loaded: loaded (/usr/lib/systemd/system/keepalived.service; enabled; vendor preset: disabled)

     Active: active (running) since Wed 2024-07-10 16:13:31 MSK; 1 weeks 4 days ago

   Main PID: 1083855 (keepalived)

      Tasks: 2 (limit: 308861)

     Memory: 3.8M

        CPU: 16h 25min 42.026s

     CGroup: /system.slice/keepalived.service

             ├─1083855 /usr/sbin/keepalived --dont-fork -D

             └─1083856 /usr/sbin/keepalived --dont-fork -D

июл 10 16:13:35 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) Keepalived\_vrrp\[1083856\]: Sending gratuitous ARP on bond0.509 for \<VIP\>

июл 10 16:13:40 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) Keepalived\_vrrp\[1083856\]: (skala-r.MHD.o) Sending/queueing gratuitous ARPs on bond0.509 for \<VIP\>

июл 10 16:13:40 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) Keepalived\_vrrp\[1083856\]: Sending gratuitous ARP on bond0.509 for \<VIP\>

июл 10 16:17:24 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) Keepalived\_vrrp\[1083856\]: Script `s3gw-status` now returning 0

июл 10 16:17:25 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) Keepalived\_vrrp\[1083856\]: VRRP\_Script(s3gw-status) succeeded

июл 10 16:17:25 [pplss-s3ru-edz-01-a.delta.sbrf.ru](http://pplss-s3ru-edz-01-a.delta.sbrf.ru) Keepalived\_vrrp\[1083856\]: (skala-r.MHD.o) Changing effective priority from 100 to 102

</details>

### Файлы логов сервисов

### Сервер с ролью "Хранилище"

**systemctl status ostor-cfgd.service** - /var/log/ostor/ostorcfgd.log.zst, для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless

**systemctl status ostor-agentd.service** -/var/log/ostor/ostor-agent.log.zst, для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless

**systemctl status s3gateway-ostor-server.service** - файл с логами отсутствует, события фиксируются в системном журнале, просмотреть содержимое журнала можно командой "journalctl -xeu s3gateway-ostor-server"

**systemctl status vstorage-csd.\&lt;имя кластера хранения\>.\*.service** - /var/log/vstorage/skala-edz1/cs-\&lt;уникальный идентификатор сервиса\>/cs.log.zst, для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless. /var/log/vstorage/skala-edz1/cs-\&lt;уникальный идентификатор сервиса\>/fatal.log, содержит сообщения о критическом сбое в работе сервиса в текстовом формате.

**systemctl status vstorage-mdsd.\&lt;имя кластера хранения\>.\*.service** - /var/log/vstorage/skala-edz1/mds-\&lt;уникальный идентификатор сервиса\>/mds.log.zst, для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless. /var/log/vstorage/skala-edz1/mds-\&lt;уникальный идентификатор сервиса\>/fatal.log, содержит сообщения о критическом сбое в работе сервиса в текстовом формате.

**systemctl status nginx.service -** /var/log/nginx/error.log - лог содержащий критические ошибки сервиса, в текстовом формате. /var/log/nginx/access.log - лог содержащий информацию о пользовательских запросах поступающих на сервер, в текстовом формате. /var/log/nginx/\&lt;уникальный идентификатор тенанта(vol\_id)\>.log - лог содержащий информацию о пользовательских запросах поступающих к тенанту, в текстовом формате.

### Сервер с ролью "Шлюз S3"

**systemctl status s3gateway-control-server.service** - /var/log/skala-s3gw-control/control.log - файл содержит информацию о действиях пользователя в web интерфейсе "Шлюз s3" в текстовом виде

**systemctl status s3gateway-proxy-server.service** - /var/log/skala-s3gw-proxy/proxy.log - файл содержит информацию в текстовом вида о поступивших запросах  и итогом их обработки

**systemctl status s3gateway-compression-server.service** - файл с логами отсутствует, события фиксируются в системном журнале, просмотреть содержимое журнала можно командой "journalctl -xeu s3gateway-compression-server"

**systemctl status nginx.service** - /var/log/nginx/error.log - лог содержащий критические ошибки сервиса, в текстовом формате. /var/log/nginx/access.log - лог содержащий информацию о пользовательских запросах поступающих на сервер, в текстовом формате.

**systemctl status haproxy.service** - файл с логами отсутствует, события фиксируются в системном журнале, просмотреть содержимое журнала можно командой "journalctl -xeu haproxy"

**systemctl status keepalived.service** - файл с логами отсутствует, события фиксируются в системном журнале, просмотреть содержимое журнала можно командой "journalctl -xeu keepalived"

### Сбор системных логов, сервер с ролью "Хранилище"

tar czf vstorage\_logs.tgz /var/log/vstorage/\*/mds\*/mds.log.zst

tar czf ostor\_logs.tgz /var/log/ostor/\*.log.zst
