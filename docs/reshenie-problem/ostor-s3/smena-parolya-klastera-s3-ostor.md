---
title: "Смена пароля кластера s3 (ostor)"
description: "Материал по машине МХД.О: смена пароля кластера s3 (ostor)."
sidebar_position: 70
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

:::warning

Важно учесть

Смена пароля требует техническое окно. Описанные действия ниже требуется применить на каждом сервере хранения, операции выполняются параллельно.

А так-же отредактировать файл конфигурации сервиса "Шлюз S3"(/opt/skala-r/s3gateway/s3gateway.config.json)

:::
**Смена пароля и применение нового пароля кластера s3(на сервере хранения)**

```bash
systemctl stop ostor-cfgd.service
echo ‘Новый пароль’ | ostor-ctl passwd -r /var/lib/ostor/configuration -P
systemctl start ostor-cfgd.service
systemctl status ostor-cfgd.service
```

```
● ostor-cfgd.service - Object storage configuration service
     Loaded: loaded (/usr/lib/systemd/system/ostor-cfgd.service; enabled; vendor preset: disabled)
     Active: active (running) since Tue 2025-06-24 08:49:16 MSK; 1min 14s ago
   Main PID: 677400 (ostorcfg-servic)
      Tasks: 5 (limit: 309048)
     Memory: 25.3M
        CPU: 3.045s
     CGroup: /vstorage.slice/vstorage-ostor.slice/ostor-cfgd.service
             └─ 677400 /usr/bin/ostorcfg-service -r /var/lib/ostor/configuration --log-dir /var/log/ostor/ --log-prefix ostorcfgd --log-compression zst

июн 24 08:49:16 xnode02 systemd[1]: Started Object storage configuration service.
июн 24 08:49:16 xnode02 ostorcfg-service[677400]: 2025-06-24 08:49:16.096 pcs_stor_service_init: msg max size 135168
```

:::warning

Описанная выше последовательность действий, не вызывает прерываний в работе сервиса s3. Но не позволит выполнять действия связанные с настройкой  кластера s3(создание новых тенантов, добавление серверов и удаление в кластере s3, удаление сервисов "S3GW" и тенантов).

Последующие действия вызывают простой в работе сервиса s3.

:::
**Применяем настройки для сервиса s3**

```bash
systemctl restart ostor-agentd.service
systemctl status ostor-agentd.service
```

```
● ostor-agentd.service - Object storage host agent service
     Loaded: loaded (/usr/lib/systemd/system/ostor-agentd.service; enabled; vendor preset: disabled)
     Active: active (running) since Tue 2025-06-17 09:57:21 MSK; 6 days ago
   Main PID: 3877919 (ostor-agent)
      Tasks: 2650 (limit: 309048)
     Memory: 18.4G
        CPU: 14h 27min 55.685s
     CGroup: /vstorage.slice/vstorage-ostor.slice/ostor-agentd.service
             ├─  241218 /usr/bin/ostor-os -r /mnt/vstorage/vols/ostor/0100000000000009 -V 100000000000009 -i 10000000000000ae --log-dir /var/log/ostor --log-prefix OS-10000000000000ae --log-compression=zst>
...
```

**Проверка успешности запуска компонентов сервиса s3, достаточно выполнить только на одном сервере кластера**

```bash
ostor-ctl agent-status | grep -v 'ACTIVE'
# должен содержать пустой вывод, статус сервиса "OFFLINE" - сервис в стадии запуска, или допущена ошибка и компоненты кластера на сервере небыли перезапущены с новым паролем. 
```

**Смена пароля в конфигурации Шлюз s3**

```bash
nano /opt/skala-r/s3gateway/s3gateway.config.json # требуется отредактировать параметр "s3_cluster_password", указав новое значение
systemctl restart s3gateway-control-server.service s3gateway-proxy-server.service
systemctl status s3gateway-control-server.service s3gateway-proxy-server.service
```

<details>
<summary>Вывод команды</summary>

```
● s3gateway-control-server.service - S3ControlServerUnit
     Loaded: loaded (/usr/lib/systemd/system/s3gateway-control-server.service; enabled; vendor preset: disabled)
     Active: active (running) since Tue 2025-06-24 09:12:10 MSK; 3s ago
   Main PID: 2484070 (s3control-serve)
      Tasks: 23 (limit: 462614)
     Memory: 12.3M
        CPU: 130ms
     CGroup: /system.slice/s3gateway-control-server.service
             └─ 2484070 /usr/bin/s3control-server --cfg_path=/opt/skala-r/s3gateway/s3gateway.config.json --addr=127.0.0.1:3000

июн 24 09:12:10 xnode05.vstoragedomain systemd[1]: Started S3ControlServerUnit.
июн 24 09:12:10 xnode05.vstoragedomain s3control-server[2484070]: 2025/06/24 09:12:10 INFO s3control-server meta info build_date=2025-05-28-10-52-35 build_commit=73342d4d7d5c72e081c06306896e464adb3e94c4
июн 24 09:12:10 xnode05.vstoragedomain s3control-server[2484070]: time=2025-06-24T09:12:10.973+03:00 level=INFO msg="confHolder " message="db_connection get from local config"
июн 24 09:12:10 xnode05.vstoragedomain s3control-server[2484070]: {"time":"2025-06-24T09:12:10.977414553+03:00","level":"INFO","msg":"control server started"}
июн 24 09:12:10 xnode05.vstoragedomain s3control-server[2484070]: INFO    2025/06/24 09:12:10.977464 database connection: established
июн 24 09:12:10 xnode05.vstoragedomain s3control-server[2484070]: INFO    2025/06/24 09:12:10.979096 cluster controller started, number of servers:  5
июн 24 09:12:11 xnode05.vstoragedomain s3control-server[2484070]: INFO    2025/06/24 09:12:11.218677 server started at:   127.0.0.1:3000
июн 24 09:12:11 xnode05.vstoragedomain s3control-server[2484070]: INFO    2025/06/24 09:12:11.270919 license state is active

● s3gateway-proxy-server.service - S3ProxyServerUnit
     Loaded: loaded (/usr/lib/systemd/system/s3gateway-proxy-server.service; enabled; vendor preset: disabled)
     Active: active (running) since Tue 2025-06-24 09:12:10 MSK; 3s ago
   Main PID: 2484071 (s3proxy-server)
      Tasks: 17 (limit: 462614)
     Memory: 10.9M
        CPU: 116ms
     CGroup: /system.slice/s3gateway-proxy-server.service
             └─ 2484071 /usr/bin/s3proxy-server --cfg_path=/opt/skala-r/s3gateway/s3gateway.config.json --addr=:443

июн 24 09:12:10 xnode05.vstoragedomain s3proxy-server[2484071]: time=2025-06-24T09:12:10.976+03:00 level=INFO msg="confHolder " message="db_connection get from local config"
июн 24 09:12:10 xnode05.vstoragedomain s3proxy-server[2484071]: INFO    2025/06/24 09:12:10.980958 database connection: established
июн 24 09:12:11 xnode05.vstoragedomain s3proxy-server[2484071]: INFO    2025/06/24 09:12:11.268947 compressor module connection is established
июн 24 09:12:11 xnode05.vstoragedomain s3proxy-server[2484071]: INFO    2025/06/24 09:12:11.270650 s3_proxy_mtls_server started at:   :444
июн 24 09:12:11 xnode05.vstoragedomain s3proxy-server[2484071]: INFO    2025/06/24 09:12:11.270671 s3_proxy_tls_server started at:   :443
июн 24 09:12:11 xnode05.vstoragedomain s3proxy-server[2484071]: INFO    2025/06/24 09:12:11.271518 license state is active
июн 24 09:12:11 xnode05.vstoragedomain s3proxy-server[2484071]: INFO    2025/06/24 09:12:11.273458 grpc server listening at:   localhost:5003

```

</details>

**Проверка успешного запуска компонентов Шлюз s3**

```bash
journalctl -xeu keepalived.service | grep 'skala-r.MHD.o status has been changed to'
# июн 23 16:52:53 s3gw-node1 Keepalived_vrrp[11372]: (skala-r.MHD.o) Changing effective priority from 102 to 100 - последняя запись содержит аналогичную строку, сервер не исправен и требуется его диагностика
# июн 23 16:52:56 s3gw-node1 Keepalived_vrrp[11372]: (skala-r.MHD.o) Changing effective priority from 100 to 102 - последняя запись содержит аналогичную строку, сервер исправен и готов к обработки пользовательских запросов
```

:::warning

Финальные проверки

Запускаем пользовательский трафик и проверяем что у пользователей во время работы не возникают ошибки. Проверку выполняем на **ведущем** сервере

:::
**Определяем статус сервера с ролью Балансировщик**

```bash
ip -br a # вывод команды не должен содержать VIP адреса кластера
journalctl -xeu keepalived.service | grep 'skala-r.MHD.o status has been changed to'
# июн 19 17:30:09 s3gw-node1 root[11431]: Notify script - skala-r.MHD.o status has been changed to - MASTER - последнее запись аналогична указанной, сервер ведущий
# июн 23 14:34:15 s3gw-node1 root[10137]: Notify script -  skala-r.MHD.o status has been changed to - BACKUP  - последнее запись аналогична указанной, сервер ведомый 
```

**Проверяем лог пользовательских запросов на наличие ошибок**

```bash
tail -f /var/log/skala-s3gw-proxy/proxy.log
```
