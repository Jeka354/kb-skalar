---
title: "Диагностика сервисов S3"
description: "Материал по машине МХД.О: диагностика сервисов s3."
sidebar_position: 50
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §4 исходника «copy_ Базовая диагностика МХД.О.md»; проверить связность и заголовок -->

## Сервер хранения/Сервер с ролью "Хранилище"

### Работа с системными утилитами кластера S3

**Получить список сервисов кластера S3**

```bash
ostor-ctl agent-status
```

<details>
<summary>Пример вывода</summary>

```
TYPE             SVC_ID     STATUS      VER     UPTIME            HOST_ID            ADDRS
S3GW   800000000000007a     ACTIVE        2     738520   0549cbf602c54a05   127.0.0.1:8007
S3GW   8000000000000079     ACTIVE        2     738521   0549cbf602c54a05   127.0.0.1:8006
...
S3GW   8000000000000054     ACTIVE        2     738541   01fb9087995f4901   127.0.0.1:8001
S3GW   8000000000000053     ACTIVE        2     738542   01fb9087995f4901   127.0.0.1:8000
ACC    4000000000000052     ACTIVE        2     738518   041c4d5a107e4204  10.1.151.36:35721
  OS   1000000000000051     ACTIVE        2     738516   03bcf9b1ccea4e03  10.1.151.35:36675
  OS   1000000000000050     ACTIVE        2     738520   0549cbf602c54a05  10.1.151.37:44517
... 
  OS   100000000000002b     ACTIVE        2     738513   02da7f9b4a2a4d02  10.1.151.34:46487
  OS   100000000000002a     ACTIVE        2     738520   0549cbf602c54a05  10.1.151.37:39363
  NS   0800000000000029     ACTIVE        2     738515   041c4d5a107e4204  10.1.151.36:33859
  NS   0800000000000023     ACTIVE        2     738514   02da7f9b4a2a4d02  10.1.151.34:41857
...  
  NS   0800000000000022     ACTIVE        2     738521   0549cbf602c54a05  10.1.151.37:38707
  NS   0800000000000002     ACTIVE        2     738512   02da7f9b4a2a4d02  10.1.151.34:40257

```

</details>

<details>
<summary>Описание предоставленной информации о сервисах кластера s3</summary>

```
Таблица с информацией об сервисах кластера s3
```

```
TYPE - указывает тип сервиса, возможны следующие типы:   
	S3GW - сервис принимающий пользовательские запросы(точка входа для пользователей),   
	ACC - сервис обслуживающий лимиты для пользователей и корзин s3,   
	NS - сервис отвечающий за маршрутизацию запросов внутри кластера s3,   
	OS - сервис отвечающий за хранение объектов и доступ к ним.   
SVC_ID - уникальный идентификатор сервиса кластера s3  
STATUS - статус сервиса кластера s3. Значение отличающееся от "ACTIVE" говорит о наличии проблем с этим сервисом  
VER - версия агента сервиса  
UPTIME - время беспрерывной работы сервиса в кластере s3. Время должно быть +- одинаковое, если какие то ноды не перезагружались или сервисы не мигрировали.  
Малый uptime говорит о том, что сервис перезапускался или мигрировал.
```

```
  
HOST_ID - уникальный идентификатор сервера на котором работает сервис кластера s3. Получить информацию о списке узлов в кластере, можно командой "ostor-ctl get-config -H" или командой "shaman stat"  
ADDRS- адрес на котором работает сервис кластера s3
```

</details>

**Получение активной конфигурации кластера s3**

```bash
# Получить полную конфигурацию кластера s3
ostor-ctl get-config
# Получить список серверов в кластере s3
ostor-ctl get-config -H
# Получить список уникальных идентификаторов тенантов и их статус
ostor-ctl get-config -V
```

<details>
<summary>Пример вывода</summary>

```
CFGD_ID                    ADDR       IS MASTER
5              10.1.151.37:2532              no
4              10.1.151.36:2532             yes
3              10.1.151.35:2532              no
2              10.1.151.34:2532              no
1              10.1.151.33:2532              no

VOL_ID             TYPE     STATE
0100000000000002   OBJ     READY

SVC_ID             VOL_ID             TYPE     STATE  URI
0800000000000002   0100000000000002     NS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/0800000000000002
0800000000000003   0100000000000002     NS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/0800000000000003
...
0800000000000028   0100000000000002     NS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/0800000000000028
0800000000000029   0100000000000002     NS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/0800000000000029
100000000000002a   0100000000000002     OS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/100000000000002a
100000000000002b   0100000000000002     OS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/100000000000002b
...
1000000000000050   0100000000000002     OS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/1000000000000050
1000000000000051   0100000000000002     OS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/1000000000000051
4000000000000052   0100000000000002    ACC     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/4000000000000052
8000000000000053   0100000000000002   S3GW     READY  svc://01fb9087995f4901/?address=127.0.0.1:8000
8000000000000054   0100000000000002   S3GW     READY  svc://01fb9087995f4901/?address=127.0.0.1:8001
...
8000000000000079   0100000000000002   S3GW     READY  svc://0549cbf602c54a05/?address=127.0.0.1:8006
800000000000007a   0100000000000002   S3GW     READY  svc://0549cbf602c54a05/?address=127.0.0.1:8007

HOST_ID          HOSTNAME          URI                               ROLES
01fb9087995f4901 10.1.151.33:2530  vstorage://skala-edz1/vols/ostor  OBJ
02da7f9b4a2a4d02 10.1.151.34:2530  vstorage://skala-edz1/vols/ostor  OBJ
03bcf9b1ccea4e03 10.1.151.35:2530  vstorage://skala-edz1/vols/ostor  OBJ
041c4d5a107e4204 10.1.151.36:2530  vstorage://skala-edz1/vols/ostor  OBJ
0549cbf602c54a05 10.1.151.37:2530  vstorage://skala-edz1/vols/ostor  OBJ

```

</details>

<details>
<summary>Описание предоставленной информации о конфигурации кластера s3</summary>

Таблица с данными о серверах в кластере s3 относительно сервиса конфигурации(ostor-cfg)

```
CFGD_ID                    ADDR       IS MASTER  
5              10.1.151.37:2532              no  
4              10.1.151.36:2532             yes  
3              10.1.151.35:2532              no  
2              10.1.151.34:2532              no  
1              10.1.151.33:2532              no  
Столбцы содержат следующую информацию:  
CFGD_ID - уникальный идентификатор в кластере s3  
ADDR - адрес на котором работает сервис ostor-cfg  
IS MASTER - статус мастера сервиса ostor-cfg  
  
Таблица с списком уникальных идентификаторов тенантов и их статусы  
VOL_ID             TYPE     STATE  
0100000000000002   OBJ     READY  
Столбцы содержат следующую информацию:  
VOL_ID - уникальный идентификатор тенанта  
TYPE - тип тенанта. Всегда должен быть "OBJ"  
STATE - статус тенанта, статус "READY" - говорит о штатной работе тенанта.   
  
Таблица с данными сервисов настроенных в кластере  
SVC_ID             VOL_ID             TYPE     STATE  URI  
0800000000000002   0100000000000002     NS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/0800000000000002  
0800000000000003   0100000000000002     NS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/0800000000000003  
...  
0800000000000028   0100000000000002     NS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/0800000000000028  
0800000000000029   0100000000000002     NS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/0800000000000029  
100000000000002a   0100000000000002     OS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/100000000000002a  
100000000000002b   0100000000000002     OS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/100000000000002b  
...  
1000000000000050   0100000000000002     OS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/1000000000000050  
1000000000000051   0100000000000002     OS     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/1000000000000051  
4000000000000052   0100000000000002    ACC     READY  vstorage://skala-edz1/vols/ostor/0100000000000002/services/4000000000000052  
8000000000000053   0100000000000002   S3GW     READY  svc://01fb9087995f4901/?address=127.0.0.1:8000  
8000000000000054   0100000000000002   S3GW     READY  svc://01fb9087995f4901/?address=127.0.0.1:8001  
...  
8000000000000079   0100000000000002   S3GW     READY  svc://0549cbf602c54a05/?address=127.0.0.1:8006  
800000000000007a   0100000000000002   S3GW     READY  svc://0549cbf602c54a05/?address=127.0.0.1:8007  
Столбцы содержат следующую информацию:  
SVC_ID - уникальный идентификатор сервиса s3  
VOL_ID - уникальный идентификатор тенанта s3  
TYPE - тип сервиса s3  
STATE - статус сервиса s3  
URI - путь до системного каталога сервиса s3(путь относительный, от точки монтирования кластера хранения. Полный путь /mnt/vstorage/vols/...)  
  
Таблица с списком серверов с ролью s3 в кластере  
HOST_ID          HOSTNAME          URI                               ROLES  
01fb9087995f4901 10.1.151.33:2530  vstorage://skala-edz1/vols/ostor  OBJ  
02da7f9b4a2a4d02 10.1.151.34:2530  vstorage://skala-edz1/vols/ostor  OBJ  
03bcf9b1ccea4e03 10.1.151.35:2530  vstorage://skala-edz1/vols/ostor  OBJ  
041c4d5a107e4204 10.1.151.36:2530  vstorage://skala-edz1/vols/ostor  OBJ  
0549cbf602c54a05 10.1.151.37:2530  vstorage://skala-edz1/vols/ostor  OBJ  
Столбцы содержат следующую информацию:  
HOST_ID - уникальный идентификатор узла s3  
HOSTNAME - адрес на котором работает сервис ostor-agent  
URI - путь до системного каталога кластера s3  
ROLES - тип роли(должна быть назначена роль "OBJ"
```

</details>

###  Ввод/вывод в режим обслуживания / Миграция сервисов S3

:::danger

Внимание

Выполнять команды с осторожностью: ввод в режим обслуживания / миграция (релокация) сервисов вызывает простои в работе сервисов S3;  
Необходимо тех. окно;

**Перед выполнением команд рекомендуется сохранить конфигурацию**

```shell
ostor-ctl agent-status &gt; /tmp/gent-status
```

```
  

```

:::
**Проверка, введен ли сервер в режим обслуживания**

```bash
ostor-ctl maintenance -P

### если вывод пустой - нет
### если вывод НЕ пустой (указан тег обслуживания) - сервер в режиме обслуживания
```

**Ввод/Вывод в режим обслуживания**

```bash
ostor-ctl maintenance -T <имя обслуживания> -E         ### ввод в обслуживание 
ostor-ctl maintenance -T <имя обслуживания> -L         ### вывод из обслуживания  
```

**Проверка, что роли сервиса S3 работают**

```bash
ostor-ctl agent-status | grep -v ACTIVE 

### Ожидается пустой вывод
```

**Если нужно перенести ostor-сервисы вручную, на другой узел, можно воспользоваться командой**

```bash
ostor-ctl bind -S $serv -H $dest

### $serv - id сервиса
### $dest - узел назначения 
```

Cкрипт (доступно в версии 6.7+) по ребалансу сервисов, который перенесет сервисы автоматически и равномерно распределит нагрузку между узлами

```bash
/usr/bin/ostor-rebalance 
```

:::tip

Для случаев, если сервер был перезагружен по ошибке без ввода его в обслуживание (что вызовет простой в работе сервисов S3 на весь период перезагрузки),  
можно воспользоваться командой, которая перенесет сервисы (кроме S3GW) из указанного узла (источника), на другие активные узлы (целевые узлы)

```shell
/usr/bin/ostor-ctl bind -H "$SRC_NODE_ID" -B 1

### "$SRC_NODE_ID" - узел источник, откуда нужно переместить сервисы
```

После того, как узел перезагрузится и вернется в штатное состояние, shaman инициирует обратную миграцию сервисов (на источник)

:::
### Проверка работоспособности системных служб (узла кластера S3)

```bash
systemctl status ostor-cfgd.service 
```

**ostor-cfgd.service**  - сервис позволяет конфигурировать кластер s3 через утилиту ostor. Его остановка не приводит к остановке работы настроенного кластера s3 и его тенантов.  
Сервис следуют устанавливать/настраивать только на узлах, где размещены/установлены сервисы MDS

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● ostor-cfgd.service - Object storage configuration service
     Loaded: loaded (/usr/lib/systemd/system/ostor-cfgd.service; enabled; vendor preset: disabled)
     Active: active (running) since Wed 2025-11-19 17:25:28 MSK; 2 weeks 0 days ago
   Main PID: 11693 (ostorcfg-servic)
      Tasks: 11 (limit: 618613)
     Memory: 135.2M
        CPU: 6min 21.469s
     CGroup: /vstorage.slice/vstorage-ostor.slice/ostor-cfgd.service
             └─ 11693 /usr/bin/ostorcfg-service -r /var/lib/ostor/configuration --log-dir /var/log/ostor/ --log-prefix ostorcfgd --log-compression zst

```

</details>

```bash
systemctl status ostor-agentd.service 
```

***ostor-agentd.service*** - сервис управляет системным ролями s3: OS, NS,ACC,S3GW. Его остановка приведет к отказу в обслуживании клиентов s3 на сервере.

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● ostor-agentd.service - Object storage host agent service
     Loaded: loaded (/usr/lib/systemd/system/ostor-agentd.service; enabled; vendor preset: disabled)
     Active: active (running) since Mon 2025-11-24 00:04:28 MSK; 1 week 3 days ago
    Process: 3134117 ExecStart=/usr/libexec/vstorage-ostor/ostor-agentd start (code=exited, status=0/SUCCESS)
   Main PID: 3134127 (ostor-agent)
      Tasks: 1824 (limit: 618613)
     Memory: 255.9G
        CPU: 1d 5h 17min 52.300s
     CGroup: /vstorage.slice/vstorage-ostor.slice/ostor-agentd.service
             ├─ 3134127 /usr/bin/ostor-agent
             ├─ 3134133 /usr/bin/ostor-s3gw -r /var/lib/ostor/local/ -V 100000000000006 -i 80000000000002cc --log-dir /var/log/ostor --log-prefix S3GW-80000000000002cc --l>
             ├─ 3134134 /usr/bin/ostor-s3gw -r /var/lib/ostor/local/ -V 100000000000006 -i 80000000000002cb --log-dir /var/log/ostor --log-prefix S3GW-80000000000002cb --l>
             ├─ 3134135 /usr/bin/ostor-s3gw -r /var/lib/ostor/local/ -V 100000000000006 -i 80000000000002ca --log-dir /var/log/ostor --log-prefix S3GW-80000000000002ca --l>
             ├─ 3134136 /usr/bin/ostor-s3gw -r /var/lib/ostor/local/ -V 100000000000006 -i 80000000000002c9 --log-dir /var/log/ostor --log-prefix S3GW-80000000000002c9 --l>
             ├─ 3134153 /usr/bin/ostor-os -r /mnt/vstorage/vols/ostor/0100000000000006 -V 100000000000006 -i 10000000000002a0 --log-dir /var/log/ostor --log-prefix OS-1000>          
```

</details>

Логи служб ostor:

**в каталоге**

```bash
/var/log/ostor/
```

**Статус службы s3gateway-ostor-server**

```bash
systemctl status s3gateway-ostor-server.service
```

***s3gateway-ostor-server.service*** - компонент "СпектS3 S3", предназначен для управления серверами с ролью "Сервер хранения". Его остановка приведет к невозможности конфигурировать конкретный сервер в кластере s3 +  в СпектS3 (UI) будут серверы с тегом "Неисправно"

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● s3gateway-ostor-server.service - S3OstorServerUnit
     Loaded: loaded (/usr/lib/systemd/system/s3gateway-ostor-server.service; enabled; vendor preset: disabled)
     Active: active (running) since Wed 2025-11-19 17:25:16 MSK; 2 weeks 0 days ago
   Main PID: 1434 (s3ostor-server)
      Tasks: 54 (limit: 618613)
     Memory: 71.0M
        CPU: 3h 12min 31.846s
     CGroup: /system.slice/s3gateway-ostor-server.service
             └─ 1434 /usr/bin/s3ostor-server

Dec 04 10:48:19 oi3-24s-000009 shaman[2404534]: time="2025-12-04T10:48:19.169923952+03:00" level=info msg="Connected to master MDS 5@10.10.18.5:2511, id=4889076" component>
Dec 04 10:48:19 oi3-24s-000009 shaman[2404534]: time="2025-12-04T10:48:19.171463118+03:00" level=info msg="exited with code 0"
Dec 04 10:48:49 oi3-24s-000009 shaman[2404570]: time="2025-12-04T10:48:49.176309652+03:00" level=info msg="started with args [stat]"
Dec 04 10:48:49 oi3-24s-000009 shaman[2404570]: time="2025-12-04T10:48:49.176791712+03:00" level=info msg="[auth_simple] set cluster name to nvmemhdo" component=vstorage i>
Dec 04 10:48:49 oi3-24s-000009 shaman[2404570]: time="2025-12-04T10:48:49.179147154+03:00" level=info msg="Connected to master MDS 5@10.10.18.5:2511, id=4889083" component>
Dec 04 10:48:49 oi3-24s-000009 shaman[2404570]: time="2025-12-04T10:48:49.180577945+03:00" level=info msg="exited with code 0"
Dec 04 10:49:09 oi3-24s-000009 shaman[2404597]: time="2025-12-04T10:49:09.396821368+03:00" level=info msg="started with args [stat]"
Dec 04 10:49:09 oi3-24s-000009 shaman[2404597]: time="2025-12-04T10:49:09.397580297+03:00" level=info msg="[auth_simple] set cluster name to nvmemhdo" component=vstorage i>
Dec 04 10:49:09 oi3-24s-000009 shaman[2404597]: time="2025-12-04T10:49:09.399646935+03:00" level=info msg="Connected to master MDS 5@10.10.18.5:2511, id=4889088" component>
Dec 04 10:49:09 oi3-24s-000009 shaman[2404597]: time="2025-12-04T10:49:09.401928554+03:00" level=info msg="exited with code 0"
```

</details>

Логи службы s3gateway-ostor:

**в каталоге**

```bash
/var/log/skala-s3gw-ostor/
```

### **Проверка статуса сервисов конкретного тенанта / сервера**

Выводим список  vol\_id и fqdn(тенантов)

**выполнить команду на любом узле хранения**

```bash
grep -H 'server_name' /etc/nginx/conf.d/*.conf

### Пример вывода:
### /etc/nginx/conf.d/s3-gateway-0100000000000005.conf: server_name test.tenants;
### /etc/nginx/conf.d/s3-gateway-0100000000000006.conf: server_name somes3.local;
```

Где  *0100000000000005 - это VOL\_ID*

Список сервисов конкретного тенанта

```bash
ostor-ctl agent-status -V <VOL_ID>

### ПРИМЕР: ostor-ctl agent-status -V 0100000000000006
### Обозначения и пример вывода в пункте 4.1.1
```

Определяем на каком сервере работает роль

**Выполняем команду вывода узов кластера S3**

```bash
ostor-ctl get-config -H

### В выводе нужны поля <HOST_ID> - уникальный идентификатор узла s3 / и <HOSTNAME> - ip адрес или имя узла на котором рабоет сервис ostor-agent
### Обозначения и пример вывода в пункте 4.1.1
```

**Фильтруем список для определения какие сервисы запущены на конкретном узле**

```bash
ostor-ctl agent-status | grep <HOST_ID> 

### Узнать количество сервисов на узле
ostor-ctl agent-status | grep <HOST_ID> | wc -l

### Обозначения и пример вывода в пункте 4.1.1
```

### Логи сервисов S3

Логи сервисов S3 находятся в каталоге

**на узле хранения**

```bash
/var/log/ostor/
```

Для углубленного анализа, может возникнуть необходимость повысить уровень логирования сервисов S3;  
Подробнее про уровни логирования в пункте 1.4&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Базовая диагностика МХД.О.md» -->

Логи в формате сжаты в формате \*.zst;

| Имя лог файла             | Сервис S3                                                                 |
|:--------------------------|:--------------------------------------------------------------------------|
| S3GW-8000\*\*\*\*.log.zst | S3GW - прокси-сервер между службами объектного хранилища и пользователями |
| OS-100000\*\*\*\*.log.zst | OS – сервер объектов                                                      |
| NS-080000\*\*\*\*.log.zst | NS – сервер имен                                                          |
| ACC-4000\*\*\*\*.log.zst  | (Account Control, или ACC) - Cервер политики корзин                       |

### NGINX - конфигурация, диагностика

Конфигурационные файлы nginx находятся в каталоге

```bash
/etc/nginx/nginx.conf                      ### главный конфиг

/etc/nginx/conf.d/s3-gateway-*.conf        ### конфигурации тенантов, где * - VOL_ID (id тананта)
```

Проверить корректность конфигурации nginx

**выполнить на узле хранения**

```bash
nginx -t

### Ожидаемый вывод:
### nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
### nginx: configuration file /etc/nginx/nginx.conf test is successful
```

В случае ошибок убедитесь, что конфигурация настроена согласно эталонной конфигурации --- ссылка на конфигурацию <!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «1. Подготовка РедОС для серверов хранения.md» -->

Состояние службы NGINX

```bash
systemctl status nginx.service
```

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● nginx.service - The nginx HTTP and reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; vendor preset: disabled)
     Active: active (running) since Mon 2025-10-20 17:19:44 MSK; 1 month 13 days ago
   Main PID: 2258 (nginx)
      Tasks: 113 (limit: 618626)
     Memory: 497.9M
        CPU: 43.706s
     CGroup: /system.slice/nginx.service
             ├─ 2258 "nginx: master process /usr/sbin/nginx"
```

</details>

**Логи NGINX находятся в каталоге**

```bash
/var/log/nginx/
```

## Сервер балансировщик/Сервер с ролью "Балансировщик"

### Проверка работоспособности системных служб сервера с ролью "Балансировщик"

```bash
systemctl status s3gateway-control-server.service 
```

 s3gateway-control-server – сервис обеспечивает работу API запросов к панели управления "СпектрS3". В случае его неработоспособности web интерфейс "СпектрS3" недоступен, влияние на трафик от клиентов s3 не оказывает

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● s3gateway-control-server.service - S3ControlServerUnit
     Loaded: loaded (/usr/lib/systemd/system/s3gateway-control-server.service; enabled; vendor preset: disabled)
     Active: active (running) since Sun 2025-11-23 21:35:15 MSK; 1 week 2 days ago
   Main PID: 1817011 (s3control-serve)
      Tasks: 36 (limit: 618626)
     Memory: 15.1M
        CPU: 4min 32.277s
     CGroup: /system.slice/s3gateway-control-server.service
             └─ 1817011 /usr/bin/s3control-server --cfg_path=/opt/skala-r/s3gateway/s3gateway.config.json --addr=127.0.0.1:3000

Dec 03 12:53:18 oi3-24s-000006 s3control-server[1817011]: 2025/12/03 12:53:18 GET /s3gateway/api/settings/vision_url 1.56033ms
Dec 03 12:53:18 oi3-24s-000006 s3control-server[1817011]: 2025/12/03 12:53:18 [oi3-24s-000006/3SfPEKwmJ8-005603] "GET https://192.168.232.163/s3gateway/api/settings/vision>
Dec 03 12:53:18 oi3-24s-000006 s3control-server[1817011]: 2025/12/03 12:53:18 GET /s3gateway/api/tenants/5 43.28531ms
Dec 03 12:53:18 oi3-24s-000006 s3control-server[1817011]: 2025/12/03 12:53:18 [oi3-24s-000006/3SfPEKwmJ8-005604] "GET https://192.168.232.163/s3gateway/api/tenants/5 HTTP/>
Dec 03 12:53:19 oi3-24s-000006 s3control-server[1817011]: {"time":"2025-12-03T12:53:19.579474701+03:00","level":"WARN","msg":"services address not fount on ostor","ostor_s>
Dec 03 12:53:26 oi3-24s-000006 s3control-server[1817011]: {"time":"2025-12-03T12:53:26.486325074+03:00","level":"WARN","msg":"services address not fount on ostor","ostor_s>
Dec 03 12:53:33 oi3-24s-000006 s3control-server[1817011]: {"time":"2025-12-03T12:53:33.559684038+03:00","level":"WARN","msg":"services address not fount on ostor","ostor_s>
Dec 03 12:53:49 oi3-24s-000006 s3control-server[1817011]: {"time":"2025-12-03T12:53:49.126515026+03:00","level":"WARN","msg":"services address not fount on ostor","ostor_s>
Dec 03 12:53:56 oi3-24s-000006 s3control-server[1817011]: 2025/12/03 12:53:56 GET /s3gateway/api/users?tenant_id=6&size=40&page=1&search=&sort=email&desc_order=false 1m0.0>
Dec 03 12:53:56 oi3-24s-000006 s3control-server[1817011]: 2025/12/03 12:53:56 [oi3-24s-000006/3SfPEKwmJ8-005597] "GET https://192.168.232.163/s3gateway/api/users?tenant_id>
lines 1-20/20 (END)
```

</details>

```bash
systemctl status s3gateway-proxy-server.service
```

s3gateway-proxy-server – сервис обеспечивает работу взаимодействие клиентов S3 и серверов хранения. Не работоспособность этого сервиса приводит к отказу в обслуживании клиентского трафика s3(подключение s3 клиентов -недоступно)

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● s3gateway-proxy-server.service - S3ProxyServerUnit
     Loaded: loaded (/usr/lib/systemd/system/s3gateway-proxy-server.service; enabled; vendor preset: disabled)
     Active: active (running) since Mon 2025-11-24 00:10:09 MSK; 1 week 2 days ago
   Main PID: 1824066 (s3proxy-server)
      Tasks: 207 (limit: 618626)
     Memory: 656.2M
        CPU: 12h 39min 42.143s
     CGroup: /system.slice/s3gateway-proxy-server.service
             └─ 1824066 /usr/bin/s3proxy-server --cfg_path=/opt/skala-r/s3gateway/s3gateway.config.json --addr=:443
```

</details>

```bash
systemctl status s3gateway-compression-server.service
```

**s3gateway-compression-server**- сервис выполняет компрессию и декомпрессию сохраняемых объектов в корзины s3 с включенной компрессией. В случае неработоспособности сервиса операции над сжатыми или сжимаемыми объектами будут заканчиваться ошибками, при этом с корзинами где отсутствует сжатие можно будет продолжать работать

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● s3gateway-compression-server.service - S3CMPServerUnit
     Loaded: loaded (/usr/lib/systemd/system/s3gateway-compression-server.service; enabled; vendor preset: disabled)
     Active: active (running) since Mon 2025-10-20 17:19:36 MSK; 1 month 13 days ago
   Main PID: 1895 (s3cmp-server)
      Tasks: 38 (limit: 618626)
     Memory: 37.5M
        CPU: 10min 28.514s
     CGroup: /system.slice/s3gateway-compression-server.service
             └─ 1895 /usr/bin/s3cmp-server --cfg_path=/opt/skala-r/s3gateway/s3gateway.config.json

Notice: journal has been rotated since unit was started, output may be incomplete.
```

</details>

```bash
systemctl status nginx.service
```

**nginx –**  сервис обеспечивает работу web интерфейса панели управления. В случае остановки сервиса, будет невозможно подключиться к панели управления "СпектрS3". Не оказывает влияние на пользовательский трафик сервиса S3

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● nginx.service - The nginx HTTP and reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; vendor preset: disabled)
     Active: active (running) since Mon 2025-10-20 17:19:44 MSK; 1 month 13 days ago
   Main PID: 2258 (nginx)
      Tasks: 113 (limit: 618626)
     Memory: 497.9M
        CPU: 43.706s
     CGroup: /system.slice/nginx.service
             ├─ 2258 "nginx: master process /usr/sbin/nginx"
```

</details>

```bash
systemctl status keepalived.service 
```

**keepalived –** сервис реализует протокол VRRP, предназначен для обеспечения высокой доступности сервиса "СпектрS3". В случае неработоспособности сервиса, возможны проблемы с обработкой отказа одного из узлов с ролью "Балансировщик"

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
keepalived.service - LVS and VRRP High Availability Monitor
     Loaded: loaded (/usr/lib/systemd/system/keepalived.service; enabled; vendor preset: disabled)
     Active: active (running) since Wed 2024-07-10 16:13:31 MSK; 1 weeks 4 days ago
   Main PID: 1083855 (keepalived)
      Tasks: 2 (limit: 308861)
     Memory: 3.8M
        CPU: 16h 25min 42.026s
     CGroup: /system.slice/keepalived.service
             ├─1083855 /usr/sbin/keepalived --dont-fork -D
             └─1083856 /usr/sbin/keepalived --dont-fork -D
```

</details>

Подробнее про keepalived в пункте 6.2&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Базовая диагностика МХД.О.md» -->

**Статус службы haproxy**

```bash
systemctl status haproxy.service
```

Подробнее про haproxy ниже, в пункте 4.2.3

###  Haproxy - балансировщик пользовательского трафика S3 сервиса

:::warning

**haproxy** –  выступает в качестве балансировщика пользовательского трафика S3 сервиса. В случае остановки сервиса, пользовательский трафик не будет направлен на сервера хранения и приведет к недоступности сервиса S3 для клиентов.

:::
Убедиться, что конфигурационные файлы соответствуют эталонной конфигурации <!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «3. Настройка сервиса Haproxy для серверов Шлюза S3.md» --> (Возможны исключения, когда HAProxy настроен не по эталонной конфигурации, что предварительно согласовано с архитектором и заказчиком)

```bash
/etc/haproxy/haproxy.cfg           ### Основной конфиг
/etc/haproxy/conf.d/http.cfg       ### конфиг для http
/etc/haproxy/conf.d/stat.cfg       ### конфиг для stat
```

<details>
<summary>Пример  /etc/haproxy/conf.d/http.cfg</summary>

frontend http  
    bind 127.0.0.1:80  
    option http-server-close  
    default\_backend s3  
    log 127.0.0.1:514   local3  
    capture request header Host len 30  
    capture request header authorization len 67  
    capture request header x-amz-content-sha256 len 48  
    capture response header x-amz-request-id len 80  
backend s3  
    balance static-rr  
      server s3\_1 10.10.88.3:80 check  
      server s3\_2 10.10.88.5:80 check

</details>

⚠ (Производить данное действие только при необходимости) Если узел хранения необходимо вывести из балансировки (прекратить к нему запросы пользователей) - можно временно отредактировать http.cfg  и закомментировать (# server s3\_1 10.10.88.3:80 check) необходимый узел хранения;

далее выполнить перезагрузку сервиса haproxy

```bash
systemctl reload haproxy.service
```

После устранения проблем, вернуть узел в балансировку , убрать комментирование и перезагрузить сервис haproxy

Проверка корректности конфигураций haproxy

**выполнить на активном балансировщике**

```bash
/usr/sbin/haproxy -f /etc/haproxy/haproxy.cfg -f /etc/haproxy/conf.d/http.cfg -f /etc/haproxy/conf.d/stat.cfg -c

### Пример штатного вывода###  NOTICE] (2020312) : haproxy version is 3.2.7-be4f72d
###  [NOTICE] (2020312) : path to executable is /usr/sbin/haproxy
###  [WARNING] (2020312) : log format ignored for frontend 'prometheus' since it has no log address.
###  Warnings were found.
```

Проверка системной службы

```bash
systemctl status haproxy.service
```

<details>
<summary>Пример вывода штатно работающей службы</summary>

```
● haproxy.service - HAProxy Load Balancer
     Loaded: loaded (/usr/lib/systemd/system/haproxy.service; enabled; vendor preset: disabled)
     Active: active (running) since Mon 2025-11-24 15:06:08 MSK; 1 week 2 days ago
    Process: 1858147 ExecStartPre=/usr/sbin/haproxy -f $CONFIG -f $CFGDIR -c -q $OPTIONS (code=exited, status=0/SUCCESS)
   Main PID: 1858153 (haproxy)
     Status: "Ready."
      Tasks: 57 (limit: 618626)
     Memory: 186.0M
        CPU: 6h 40min 1.169s
     CGroup: /system.slice/haproxy.service
             ├─ 1858153 /usr/sbin/haproxy -Ws -f /etc/haproxy/haproxy.cfg -f /etc/haproxy/conf.d -p /run/haproxy.pid
             └─ 1858159 /usr/sbin/haproxy -Ws -f /etc/haproxy/haproxy.cfg -f /etc/haproxy/conf.d -p /run/haproxy.pid
```

</details>

### Конфигурационный файл СпектрS3

Конфигурационный файл с настройками СпектрS3 находится в каталоге:

```bash
/opt/skala-r/s3gateway/s3gateway.config.json
```

Содержимое файла должно соответствовать эталонным настройкам, пример по ссылке <!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «5. Настройка и запуск сервисов Шлюза S3.md» -->

:::danger

Добавление | Удаление узлов хранения

При добавлении, или удалении узлов хранения. Необходимо удалить, или добавить информацию об узле хранения в файл "/opt/skala-r/s3gateway/s3gateway.config.json"

После чего перезапустить сервисы: "s3gateway-control-server", s3gateway-proxy-server.

:::
## Визион - состояния кластера S3

В UI СпектрS3 перейдите на вкладку "Мониторинг" → Dashboard → МХД.О → МХД.О - Кластер S3

<details>
<summary>Пример</summary>

&lt;!-- TODO(review): изображение 189210486.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

</details>
