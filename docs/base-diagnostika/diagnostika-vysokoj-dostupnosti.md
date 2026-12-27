---
title: "Диагностика высокой доступности серверов МХД.О"
description: "Проверка высокой доступности: роль MDS и сервис Shaman на серверах хранения, кластер СУБД и keepalived на узлах балансировки."
sidebar_position: 60
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §5, §6 исходника «copy_ Базовая диагностика МХД.О.md»; проверить связность и заголовок -->

### Диагностика высокой доступности в рамках серверов хранения

:::tip

источник

Выключение/включение компонентов ПАК и ПАК целиком&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Выключение_включение компонентов ПАК и ПАК целиком.md» -->

:::
Для организации высокой доступности серверов хранения, они объединены в кластер высокой доступности и подразделяется на следующие блоки:

- роль MDS
- Сервис Shaman

### Роль MDS

:::warning

Высокая доступность роли MDS реализована в рамках сервиса и не требует дополнительного ПО для организации кворума и выбора лидера.   
Схема реализации предполагает наличие активной "мастер" роли и ведомых сервисов.   
Для выбора мастер роли должен быть обеспечен кворум, состоящий из нечетного количества сервисов MDS (5шт)  
Важно понимать, что при выключении сервера с ролью "Мастер MDS", произойдет задержка в работе кластера хранения и кластера s3. Задержка будет связанна с поиском нового мастера MDS и будет равна времени гонки и применения роли на нового мастера(не превышает 1 сек.)

:::
**Проверить статус сервиса MDS, количество, на каком узле мастер MDS, точка монтирования**

```bash
vstorage -c <имя кластера хранения> stat                     ### по всему кластеру
vstorage -c <имя кластера хранения> list-services -M         ### локально на узле хранения

vstorage -c <имя кластера хранения> get-event                ### события кластера, обратить внимание на смену мастера MDS
vstorage -c <имя кластера хранения> get-event --last-day     ### события за последний день 
vstorage -c <имя кластера хранения> get-event --last-week    ### события за последнюю неделю 
```

Статусы и обозначения подробнее описаны в пункте ***3.1 Получение состояния кластера хранения***

Обратить внимание:  
Статусы сервисов должны быть *active.   
Частые смены мастера MDS, в событиях, сигнализируют о проблемах с кластером;*

### Сервис Shaman - механизм HA(высокой доступности) для кластера vstorage

:::warning

Shaman

Shaman (High Availability) - механизм HA(высокой доступности) для кластера vstorage: он отслеживает доступность узлов по heartbeat-ключам в MDS key-value store и при отказе узла инициирует процедуры восстановления/перераспределения.   
Heartbeat создаётся и обновляется процессом vstorage-mount при монтировании ФС vstorage

:::

:::tip

подробнее про shaman

[https://help.cyberprotect.ru/article/ru/5059-ispolzovanie-servisa-shaman-dlya-obespecheniya-vysokoj-dostupnosti-sluzhb-klastera-hranilisha-dannyh.html](https://help.cyberprotect.ru/article/ru/5059-ispolzovanie-servisa-shaman-dlya-obespecheniya-vysokoj-dostupnosti-sluzhb-klastera-hranilisha-dannyh.html)

:::
#### Конфигурация Shaman

**Просмотр и изменение**

```bash
shaman get-config             ### просмотр 
shaman set-config key=value   ### изменение 
```

<details>
<summary>Пример вывода</summary>

WATCHDOG\_TIMEOUT=10  
LOCKOUT\_THRESHOLD=2  
SOFT\_LOCKOUT\_PERIOD=60  
RESOURCE\_SYNC\_PERIOD=86400  
COLLECT\_PROBLEM\_REPORT\_ON\_NODE\_CRASH=no  
PROBLEM\_REPORT\_LOCAL\_STORE\_SIZE\_LIMIT=2048  
NODE\_CRASH\_PER\_HOUR\_THRESHOLD=3  
SELF\_HEALING\_REBOOT\_ENABLED=yes

</details>

В выводе нужно обратить внимание на параметры:

:::danger

Ключевые параметры

**LOCKOUT\_THRESHOLD**=X -  порог для количества одновременно вышедших из строя узлов.  Если "количество одновременно вышедших из строя узлов" ≥ X, master входит в soft lockout и перестаёт обрабатывать падения узлов / выполнять автоматическую релокацию ресурсов (failover). Значения должны иметь проектные показатели и менять на свое усмотрение не стоит!  
**SOFT\_LOCKOUT\_PERIOD**=seconds - длительность soft lockout. Если по истечении периода "количество одновременно вышедших из строя узлов" всё ещё ≥ X, master переходит в hard lockout. Из hard lockout выходит только когда"количество одновременно вышедших из строя узлов" становится 0.   
NODE\_CRASH\_PER\_HOUR\_THRESHOLD=X - порог частоты отказов узла: “количество отказов за последний час на узел”. При достижении порога master автоматически переводит узел в Suspended (исключает из HA-обработки).

:::
*В данном примере *LOCKOUT\_THRESHOLD=2 - что обозначает, что можно потерять 1 узел (shaman продолжит роль HA); при потере 2+ узлов shaman перестаёт обрабатывать падения узлов и выполнять автоматическую релокацию ресурсов (failover), переходит в  lockout;*Следует учитывать уровень репликации или помехоустойчевого кодирования тенанта при выборе данного параметра;*

*NODE\_CRASH\_PER\_HOUR\_THRESHOLD=3 в данном примере, если сервер упал 3 раза за час, то shaman переводит его в статус Suspend;*

#### *Диагностика shaman*

**Проверка статуса кластера высокой доступности shaman**

```bash
shaman stat
```

<details>
<summary>Пример вывода</summary>

```
Cluster 'mhdo'
 Nodes: 5
 Resources: 0

    NODE_IP    STATUS NODE_ID          ROLES RESOURCES
    10.10.18.2 Active 12acddab5f25429f S3    
 *  10.10.18.1 Active 1449dabe9855489b S3    
  M 10.10.18.5 Active 30d3d718307c4db3 S3    
    10.10.18.3 Active 3808779494744c22 S3    
    10.10.18.4 Active 83237934fa6845d6 S3 
```

</details>

<details>
<summary>Описание предоставленной информации о кластере высокой доступности</summary>

Общая информация о кластере:

```
Cluster 'mhdo' - имя кластера высокой доступности  
Nodes: 5 - кол-во узлов участвующих в кластере высокой доступности  
Resources: 0 - кол-во ресурсов управляемых кластером  
  
Таблица с информацией об узлах кластера высокой доступности  
NODE_IP - ip адрес уза кластера высокой доступности, дополнительно столбец содержит информацию: "M" - текущий мастер в кластере хранения, "*" - сервер с которого выполнили команду "shaman stat"  
STATUS - статус узла кластера высокой доступности, значение отличающееся от "Active" говорит о проблеме на узле кластера  
NODE_ID - уникальный идентификатор узла кластера высокой доступности  
ROLES - список ролей назначенных узлу кластера высокой доступности. Обязательно должна быть назначена роль "S3"  
RESOURCES - список ресурсов назначенных узлу кластера высокой доступности, список должен быть пустым
```

</details>

| Статус узла (`shaman stat/top`) | Что означает (по `man shaman`) |
| --- | --- |
| **Active** | Файловая система **vstorage смонтирована** на узле и **mount point healthy**. |
| **Inactive** | Файловая система **vstorage не смонтирована** на узле. / Узел недосупен |
| **Pending** | Узел недоступен “crashed”, и его ресурсы **в процессе релокации** на другие узлы HA-кластера. |
| **Suspended** | **Членство узла в HA-кластере приостановлено**. Master **игнорирует потерю сетевой связности** на этом узле; если узел “упадёт”, его **clustered resources не будут релокейтиться** на другие узлы; suspended-узел **не получает** запросы на релокацию (на него “ничего не переедет”). Вернуть обратно — `shaman resume`. |

**Вывести логи сервиса. Красным текстом выделены ошибки, желтым - предупреждения.**

```json
shaman log view
```

> Так же логи находятся в каталоге ***/var/log/shaman/***

Проверить конфигурацию кластера S3 для сравнения с конфигурацей Shaman

**Выполнить команду на любом узле хранения**

```bash
 ostor-ctl get-config -H

### Пример вывода
### HOST_ID          HOSTNAME         URI                         ROLES
### 30d3d718307c4db3 10.10.18.5:2530  vstorage://mhdo/vols/ostor  OBJ
### 83237934fa6845d6 10.10.18.4:2530  vstorage://mhdo/vols/ostor  OBJ
### 3808779494744c22 10.10.18.3:2530  vstorage://mhdo/vols/ostor  OBJ
### 12acddab5f25429f 10.10.18.2:2530  vstorage://mhdo/vols/ostor  OBJ
### 1449dabe9855489b 10.10.18.1:2530  vstorage://mhdo/vols/ostor  OBJ
```

> ⚠ проверить, что набор узлов/адресов, которые есть в  S3-конфигурации, соответствует рабочим узлам хранения, которые присутствуют в HA (shaman stat)  
>  ⚠ проверить роли, что все они OBJ

**Временно вывести/включить узел в работу**

```bash
shaman suspend ### временно вывести из HA
### пример 
###    NODE_IP    STATUS    NODE_ID          ROLES RESOURCES
### *  10.10.18.1 Suspended 1449dabe9855489b S3

shaman resume  ### вернуть обратно 
### пример 
### shaman resume -N d9181a004a134046 --token node_crash_per_hour_threshold 
```

:::tip

Подробнее описано в статье&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Сервис shaman.md» -->

:::

### Диагностика высокой доступности в рамках узла "Балансировщик"

:::danger

В случае выключения или "отказа" мастер-сервера возникнет простой в работе не более 5 сек. – средства высокой доступности переключатся на доступный сервер из кластера.  
Для выключения серверов балансировщиков не требуется вводить их в обслуживание, но требуется закладывать простой в работе.

:::
Для организации высокой доступности серверов балансировщиков, они объединены в кластер высокой доступности и подразделяется на следующие блоки:

- Кластер СУБД
- Keepalived (VIP)

### Кластер СУБД (PostgreSQL + Pacemaker/Corosync)

Системная БД развернута **на двух балансировщиках**, доступ к ней идёт через **VIP-адрес**, а в **узлы хранения** участвуют в **кворуме** HA-кластера.

#### **Конфигурация кластера СУБД**

**Выполнить команду**

```bash
pcs config show
```

<details>
<summary>Пример вывода штатно функц-го кластера</summary>

```
pcs config show
Cluster Name: mhd-603
Corosync Nodes:
 s3gw01 s3gw02 vstor01 vstor02 vstor03
Pacemaker Nodes:
 s3gw01 s3gw02 vstor01 vstor02 vstor03

Resources:
  Group: system-db
    Resource: ClusterIP (class=ocf provider=heartbeat type=IPaddr2)
      Attributes: ClusterIP-instance_attributes
        cidr_netmask=24
        ip=10.10.30.25
        nic=bond100.30
      Operations:
        monitor: ClusterIP-monitor-interval-3s
          interval=3s
        start: ClusterIP-start-interval-0s
          interval=0s
          timeout=20s
        stop: ClusterIP-stop-interval-0s
          interval=0s
          timeout=20s
  Clone: pgsql-clone
    Meta Attributes: pgsql-clone-meta_attributes
      clone-max=2
      clone-node-max=1
      master-max=1
      master-node-max=1
      notify=true
      promotable=true
    Resource: pgsql (class=ocf provider=heartbeat type=pgsql)
      Attributes: pgsql-instance_attributes
        check_wal_receiver=true
        master_ip=10.10.30.25
        node_list="s3gw01 s3gw02"
        pgctl=/usr/pgsql-15/bin/pg_ctl
        pgdata=/var/lib/pgsql/15/data
        primary_conninfo_opt="keepalives_idle=60 keepalives_interval=5 keepalives_count=5"
        psql=/usr/pgsql-15/bin/psql
        rep_mode=sync
        repuser=postgres
      Operations:
        demote: pgsql-demote-interval-0s
          interval=0s
          timeout=60s
          on-fail=stop
        methods: pgsql-methods-interval-0s
          interval=0s
          timeout=5s
        monitor: pgsql-monitor-interval-3s
          interval=3s
          timeout=60s
          role=Master
        monitor: pgsql-monitor-interval-4s
          interval=4s
          timeout=60s
          on-fail=restart
        notify: pgsql-notify-interval-0s
          interval=0s
          timeout=60s
        promote: pgsql-promote-interval-0s
          interval=0s
          timeout=60s
          on-fail=restart
        start: pgsql-start-interval-0s
          interval=0s
          timeout=60s
          on-fail=restart
        stop: pgsql-stop-interval-0s
          interval=0s
          timeout=60s
          on-fail=block

Stonith Devices:
Fencing Levels:

Location Constraints:
  Resource: ClusterIP
    Disabled on:
      Node: vstor01 (score:-INFINITY) (id:location-ClusterIP-vstor01--INFINITY)
      Node: vstor02 (score:-INFINITY) (id:location-ClusterIP-vstor02--INFINITY)
      Node: vstor03 (score:-INFINITY) (id:location-ClusterIP-vstor03--INFINITY)
  Resource: pgsql-clone
    Disabled on:
      Node: vstor01 (score:-INFINITY) (id:location-pgsql-clone-vstor01--INFINITY)
      Node: vstor02 (score:-INFINITY) (id:location-pgsql-clone-vstor02--INFINITY)
      Node: vstor03 (score:-INFINITY) (id:location-pgsql-clone-vstor03--INFINITY)
Ordering Constraints:
  promote pgsql-clone then start ClusterIP (score:INFINITY) (non-symmetrical) (id:order-pgsql-clone-ClusterIP-INFINITY)
  demote pgsql-clone then stop ClusterIP (kind:Mandatory) (non-symmetrical) (id:order-pgsql-clone-ClusterIP-mandatory)
Colocation Constraints:
  ClusterIP with pgsql-clone (score:INFINITY) (rsc-role:Started) (with-rsc-role:Master) (id:colocation-ClusterIP-pgsql-clone-INFINITY)
Ticket Constraints:

Alerts:
 No alerts defined

Resources Defaults:
  Meta Attrs: build-resource-defaults
    resource-stickiness=1
Operations Defaults:
  No defaults set

Cluster Properties:
 cluster-infrastructure: corosync
 cluster-name: mhd-603
 dc-version: 2.1.6-1.el7-6fdc9deea29
 have-watchdog: false
 last-lrm-refresh: 1770017531
 stonith-enabled: false

Tags:
 No tags defined

Quorum:
  Options:
```

</details>

Обратить внимание:  
ip - vip адрес  
nic - сетевой интерфейс  
Alerts - предупреждения

**Конфигурация postgres**

:::tip

каталог с конфигурациями postgres

/var/lib/pgsql/15/data/

:::
<details>
<summary>конфиг postgresql.conf должен содержать строки</summary>

wal\_keep\_size = 128  
log\_directory = '/var/log/postgres-15/'

</details>

<details>
<summary>конфиг pg_hba.conf</summary>

```
# TYPE  DATABASE        USER            ADDRESS                 METHOD
# "local" is for Unix domain socket connections only
local   all             all                                     peer
# IPv4 local connections:
host    all             all             127.0.0.1/32            scram-sha-256
host    s3gw            s3gwuser        <IP 1-вого сервера балансировщика>/32            md5
host    s3gw            s3gwuser        <IP 2-го сервера балансировщика>/32            md5
# IPv6 local connections:
host    all             all             ::1/128                 scram-sha-256
# Allow replication connections from localhost, by a user with the
# replication privilege.
local   replication     all                                     peer
host    replication     all             127.0.0.1/32            scram-sha-256
host    replication     all             ::1/128                 scram-sha-256
host    replication     postgres        <IP 1-вого сервера балансировщика>/32       trust
host    replication     postgres        <IP 2-го сервера балансировщика>/32       trust
```

</details>

<details>
<summary>конфиг postgresql.auto.conf</summary>

```
# Do not edit this file manually!
# It will be overwritten by the ALTER SYSTEM command.
listen_addresses = '*'
# BEGIN Replication setup
wal_level = replica
archive_mode = on
archive_command = 'cd .'
max_wal_senders = 8
hot_standby = on
# END Replication setup
```

</details>

#### Диагностика кластера СУБД (Corosync/pacemaker)

**Общий статус кластера**

**Статус кластера**

```bash
pcs status --full
```

<details>
<summary>Пример корректно работающего кластера</summary>

```
Cluster name: MHD-642-mhdo-1
Cluster Summary:
  * Stack: corosync (Pacemaker is running)
  * Current DC: MHD-642-STOR-03 (5) (version 2.1.6-1.el7-6fdc9deea29) - partition with quorum
  * Last updated: Thu Dec 11 10:37:24 2025 on MHD-642-S3GW-01
  * Last change:  Fri Dec  5 18:43:34 2025 by root via crm_attribute on MHD-642-S3GW-01
  * 5 nodes configured
  * 3 resource instances configured

Node List:
  * Node MHD-642-S3GW-01 (1): online, feature set 3.17.4
  * Node MHD-642-S3GW-02 (2): online, feature set 3.17.4
  * Node MHD-642-STOR-01 (3): online, feature set 3.17.4
  * Node MHD-642-STOR-02 (4): online, feature set 3.17.4
  * Node MHD-642-STOR-03 (5): online, feature set 3.17.4

Full List of Resources:
  * Resource Group: system-db:
    * ClusterIP (ocf::heartbeat:IPaddr2):        Started MHD-642-S3GW-01
  * Clone Set: pgsql-clone [pgsql] (promotable):
    * pgsql     (ocf::heartbeat:pgsql):  Master MHD-642-S3GW-01
    * pgsql     (ocf::heartbeat:pgsql):  Slave MHD-642-S3GW-02

Node Attributes:
  * Node: MHD-642-S3GW-01 (1):
    * master-pgsql                      : 1000      
    * pgsql-data-status                 : LATEST    
    * pgsql-master-baseline             : 00000000030000A0
    * pgsql-receiver-status             : normal (master)
    * pgsql-status                      : PRI       
  * Node: MHD-642-S3GW-02 (2):
    * master-pgsql                      : 100       
    * pgsql-data-status                 : STREAMING|SYNC
    * pgsql-receiver-status             : normal    
    * pgsql-status                      : HS:sync   

Migration Summary:

Tickets:

PCSD Status:
  MHD-642-S3GW-01: Online
  MHD-642-S3GW-02: Online
  MHD-642-STOR-01: Online
  MHD-642-STOR-02: Online
  MHD-642-STOR-03: Online

Daemon Status:
  corosync: active/enabled
  pacemaker: active/enabled
  pcsd: active/enabled
```

Напротив имени активного мастера СУБД у ресурса "pgsql" будет указан статус "Master"

</details>

На что обратить внимание:

- `ClusterIP (IPaddr2)` **Started** на том же узле, где **Master pgsql**
- `pgsql-clone` (promotable): **Master** на одном s3gw и **Slave** на втором
- В выводе не должны быть ошибки

**Кворум**

Для корректного запуска - серверу необходим кворум, в который входит часть серверов хранения(список можно получить из вывода "pcs status quorum", раздел "Membership information"), необходимо минимум 2 дополнительных узла. 

**Кворум кластера**

```bash
pcs status quorum
```

<details>
<summary>Пример вывода</summary>

```
Quorum information
------------------
Date:             Thu Dec 11 10:38:04 2025
Quorum provider:  corosync_votequorum
Nodes:            5
Node ID:          1
Ring ID:          1.9
Quorate:          Yes

Votequorum information
----------------------
Expected votes:   5
Highest expected: 5
Total votes:      5
Quorum:           3  
Flags:            Quorate 

Membership information
----------------------
    Nodeid      Votes    Qdevice Name
         1          1         NR MHD-642-S3GW-01 (local)
         2          1         NR MHD-642-S3GW-02
         3          1         NR MHD-642-STOR-01
         4          1         NR MHD-642-STOR-02
         5          1         NR MHD-642-STOR-03
```

</details>

Обратить внимание на:  
Flags:              -  должно быть Quorate  
Expected votes:   - сколько голосов ожидается по конфигу  
Quorum:           - минимум голосов, чтобы был кворум

**Демоны высокой доступности**

```bash
systemctl status pcsd corosync pacemaker
```

Ожидаем: `active/running`

**VIP на мастере**

```bash
ip -br a | grep <VIP>
```

VIP должен быть **на одном** балансировщике (мастере).

#### **Примеры ошибок и их исправление**

Ошибки  авторизации / репликации / рассинхронизации / выпал сервер (инцидент, не авария)

<details>
<summary>Пример</summary>

pcs status --full

Node Attributes:  
  \* Node: s3gw01 (1):  
    \* master-pgsql                      : 1000        
    \* pgsql-data-status                 : LATEST      
    \* pgsql-master-baseline             : 00000000130001C0  
    \* pgsql-receiver-status             : normal (master)  
    \* pgsql-status                      : PRI         
  \* Node: s3gw02 (2):  
    \* master-pgsql                      : -INFINITY   
    \* pgsql-data-status                 : DISCONNECT  
    \* pgsql-receiver-status             : ERROR       
    \* pgsql-status                      : HS:alone

Migration Summary:

Tickets:

PCSD Status:  
  s3gw01: Online  
  s3gw02: Unable to authenticate  
  vstor01: Online  
  vstor02: Online  
  vstor03: Online

Daemon Status:  
  corosync: active/enabled  
  pacemaker: active/enabled  
  pcsd: active/enabled

</details>

Ошибка: PCSD аутентификация: Узел s3gw02 не аутентифицирован (Unable to authenticate).  
s3gw02: Unable to authenticate  
Исправление:

**Восстановите аутентификацию**

```bash
pcs host auth s3gw02 -u hacluster -p <пароль>
pcs cluster sync
```

Ошибка: Реплика на узле s3gw02 в состоянии ошибки (pgsql-receiver-status: ERROR, pgsql-data-status: DISCONNECT). Кластер работает, но без отказоустойчивости БД.  
  \* master-pgsql                      : -INFINITY   
    \* pgsql-data-status                 : DISCONNECT  
    \* pgsql-receiver-status             : ERROR       
    \* pgsql-status                      : HS:alone

Исправление:

:::danger

ВНИМАНИЕ!

Выполнение скрипта *sync-db.sh* необходимо выполнять на узле с ошибкой. Выполнение скрипта деструктивно, т.к. затирает конфигурацию БД на хосте, на котором он выполняется. Перед выполнением скрипта необходимо сделать резервную копию каталога с БД на той ноде, где выполняется скрипт.

**Резервная копия**

```yaml
mkdir /var/lib/pgsql/15/$(date +%Y-%m-%d)_bkp &amp;&amp; cp -r /var/lib/pgsql/15/data/* /var/lib/pgsql/15/$(date +%Y-%m-%d)_bkp/
```

:::
**Выполните восстановление**

```bash
/var/lib/pgsql/skala/sync-db.sh
### при необходимости выполните "pcs node standby" - "pcs resource cleanup" - "pcs node unstandby"  на проблемном узле
### проверьте статус для проверки исправлнеия 
```

### Keepalived - сервис высокой доступности

Обеспечение и автоматическое переключение VIP-адреса (механизм VRRP).

#### Конфигурация

```bash
cat /etc/keepalived/keepalived.conf
```

<details>
<summary>Содержимое файла конфигурации keepalived</summary>

```
! Configuration File for keepalived
global_defs {
	vrrp_version 3		# указываем версию протокола VRRP
	vrrp_min_garp true	# отключаем дублирование пакетов ARP/NA при смене мастера
	snmp_socket tcp:127.0.0.1:5000 # включаем передачу метрик по протоколу SNMP
}

vrrp_script s3gw-status {
	script "/etc/keepalived/scripts-skala-r/hcheck.sh"	# Скрипт для проведения проверки работоспособности
	interval 1											# Частота выполнения проверки
	weight 2											# Вес проверки, в случае успешного прохождения прибавляется к приоритету сервера
	timeout 1                     						# Максимально время ожидания выполнения проверки
	rise 2                        						# Кол-во успешно пройдеyных проверок для принятия решения об успешном прохождении проверки
	fall 2                        						# Кол-во не успешно пройдеyных проверок для принятия решения об не успешном прохождении проверок
}

vrrp_instance skala-r.MHD.o {
	interface ens4										# Сетевой интерфейс для VIP
	state BACKUP										# Начальное состояние в кластере для сервера, в режиме "nopreempt" доступно только "BACKUP"
    nopreempt											# Запрещает возвращать роль на старого мастера, после его восстановления
    advert_int 1										# Частота поиска мастера в кластере
	virtual_router_id 55          						# Уникальный идентификатор маршрута, должен совпадать на серверах(основном и ведомом). Желательно сопоставлять с последним октетом VIP для избегания путаницы в настройке
	priority 100                						# Приоритет сервера в кластере
	
   authentication {
        auth_type PASS									# Тип авторизации, нужна для защиты кластера от пересечения с другими кластерами keepalived
        auth_pass S3gw55^o								# Защитный пароль, максимальная длина - 8 символов
    } 

  virtual_ipaddress {
	192.168.191.55/24          							# Балансируемый VIP
  }

  track_script {
	s3gw-status											# Скрипт проверяющий состояние сервисов
  }
  notify "/etc/keepalived/scripts-skala-r/notify.sh"	# Скрипт реагирующий на изменение статуса узлов
}

```

</details>

> virtual\_router\_id, auth\_pass, virtual\_ipaddress, advert\_int должны совпадать на обоих узлах

#### Диагностика Keepalived

**Для выявления текущего узла, на котором размещен VIP адрес, необходимо выполнить команду**

```bash
ip -br a | grep <vip ip-адрес>
```

команда отобразит сетевой интерфейс с vip-адресом (если vip-адрес активен на данном сервере);  
Информация о текущем статусе VIP доступна также из системы мониторинга "Визион";

**проверка статуса сервиса**

```bash
systemctl status keepalived.service 
```

Статус должен быть *Active: active (running)*

Файл с логами сервиса отсутствует (по умолчанию), события фиксируются в системном журнале, просмотреть содержимое журнала можно командой

```bash
journalctl -xeu keepalived
```

В случае, если логирование нстроено, логи находятся в каталоге

```bash
/var/log/keepalived-skala-r/keepalived.log
```

**Проверка корректности конфига**

```bash
keepalived -t
```

Для успешного выполнения hcheck скрипта, необходимо:

```bash
# Чтобы  5 сервисов (s3cmp-server s3control-server s3proxy-server haproxy nginx)  были активны
killall -0 s3cmp-server s3control-server s3proxy-server haproxy nginx
echo "Статус: $? (0=все OK)"

# Порты (127.0.0.1:80|0.0.0.0:443|127.0.0.1:3000|0.0.0.0:6006) - доступны 
ss -tln | grep -E '(127.0.0.1:80|0.0.0.0:443|127.0.0.1:3000|0.0.0.0:6006)'

```

**Проверка healthcheck-скрипта**

```bash
bash -x /etc/keepalived/scripts-skala-r/hcheck.sh; echo $?
```

<details>
<summary>Пример когда проверка прошла(все сервисы доступны) (код = 0)</summary>

+ services=("s3cmp-server" "s3control-server" "s3proxy-server" "haproxy" "nginx")  
+ for service in $\{services\[\*\]\}  
+ killall -0 s3cmp-server  
+ '\[' 0 -ne 0 '\]'  
+ for service in $\{services\[\*\]\}  
+ killall -0 s3control-server  
+ '\[' 0 -ne 0 '\]'  
+ for service in $\{services\[\*\]\}  
+ killall -0 s3proxy-server  
+ '\[' 0 -ne 0 '\]'  
+ for service in $\{services\[\*\]\}  
+ killall -0 haproxy  
+ '\[' 0 -ne 0 '\]'  
+ for service in $\{services\[\*\]\}  
+ killall -0 nginx  
+ '\[' 0 -ne 0 '\]'  
++ ss -ant  
++ grep LISTEN  
++ grep -P '127.0.0.1:80 |0.0.0.0:443 |127.0.0.1:3000 |0.0.0.0:6006 '  
++ wc -l  
+ countP=4  
+ '\[' 4 -ne 4 '\]'  
+ exit 0  
0

</details>

<details>
<summary>Пример, когда какой-то из сервисов недоступен, код=1 (в примере s3proxy-server)</summary>

bash -x /etc/keepalived/scripts-skala-r/hcheck.sh; echo $?  
+ services=("s3cmp-server" "s3control-server" "s3proxy-server" "haproxy" "nginx")  
+ for service in $\{services\[\*\]\}  
+ killall -0 s3cmp-server  
+ '\[' 0 -ne 0 '\]'  
+ for service in $\{services\[\*\]\}  
+ killall -0 s3control-server  
+ '\[' 0 -ne 0 '\]'  
+ for service in $\{services\[\*\]\}  
+ killall -0 s3proxy-server  
+ '\[' 1 -ne 0 '\]'  
+ echo s3proxy-server  
s3proxy-server  
+ exit 1  
1

</details>

Просмотр событий по переключениям VIP

```bash
journalctl -u keepalived --no-pager | egrep -i "MASTER|BACKUP|FAULT"
```

<details>
<summary>Пример вывода</summary>

an 26 15:24:29 s3gw02 Keepalived\_vrrp\[1203\]: (skala-r.MHD.o) Entering BACKUP STATE (init)  
Jan 26 15:24:30 s3gw02 Keepalived\_vrrp\[1203\]: (skala-r.MHD.o) master set to 192.168.101.23  
Jan 28 16:21:46 s3gw02 Keepalived\_vrrp\[1153\]: (skala-r.MHD.o) Entering BACKUP STATE (init)  
Jan 28 16:21:47 s3gw02 root\[1188\]: Notify script -  skala-r.MHD.o status has been changed to - BACKUP  
Jan 28 16:21:47 s3gw02 Keepalived\_vrrp\[1153\]: (skala-r.MHD.o) master set to 192.168.101.23  
Feb 02 11:18:56 s3gw02 Keepalived\_vrrp\[1153\]: (skala-r.MHD.o) Backup received priority 0 advertisement  
Feb 02 11:18:56 s3gw02 Keepalived\_vrrp\[1153\]: (skala-r.MHD.o) Entering MASTER STATE  
Feb 02 11:18:56 s3gw02 Keepalived\_vrrp\[1153\]: (skala-r.MHD.o) Master received advert from 192.168.101.26 with same priority 100 but higher IP address than ours  
Feb 02 11:18:56 s3gw02 Keepalived\_vrrp\[1153\]: (skala-r.MHD.o) Entering BACKUP STATE  
Feb 02 11:18:56 s3gw02 root\[2858267\]: Notify script -  skala-r.MHD.o status has been changed to - BACKUP  
Feb 02 11:33:56 s3gw02 Keepalived\_vrrp\[1149\]: (skala-r.MHD.o) Entering BACKUP STATE (init)  
Feb 02 11:33:57 s3gw02 Keepalived\_vrrp\[1149\]: (skala-r.MHD.o) master set to 192.168.101.26  
Feb 03 09:36:24 s3gw02 Keepalived\_vrrp\[1149\]: (skala-r.MHD.o) Backup received priority 0 advertisement  
Feb 03 09:36:25 s3gw02 Keepalived\_vrrp\[1149\]: (skala-r.MHD.o) Entering MASTER STATE

</details>
