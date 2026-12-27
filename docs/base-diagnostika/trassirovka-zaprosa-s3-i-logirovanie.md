---
title: "Трассировка клиентского запроса S3 и настройка логирования"
description: "Материал по машине МХД.О: трассировка клиентского запроса s3 и настройка логирования."
sidebar_position: 120
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

**1. Предварительная подготовка:**

**Для трассировки необходимо донастроить логирование haproxy на нодах Шлюза S3 и ostor на нодах хранения.**

**1a) Настройки логирования** **haproxy:**

```
  

```

**-** создать дополнительный файл конфигурации для rsyslog

**touch /etc/rsyslog.d/haproxy.conf &amp;&amp; cat &gt; /etc/rsyslog.d/haproxy.conf &lt;&lt; EOF local2.\* /var/log/haproxy/haproxy.log EOF**

```java
local2.* /var/log/haproxy/haproxy.log
EOF
```

&lt;!-- TODO(review): изображение 189210293.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

- внести изменения в конфигурацию rsyslog:

**cat &gt; /etc/rsyslog.conf &lt;&lt; EOF**

```java
# rsyslog configuration file

# For more information see /usr/share/doc/rsyslog-*/rsyslog_conf.html
# or latest version online at http://www.rsyslog.com/doc/rsyslog_conf.html
# If you experience problems, see http://www.rsyslog.com/doc/troubleshoot.html

#### GLOBAL DIRECTIVES ####

# Where to place auxiliary files
global(workDirectory="/var/lib/rsyslog")

#### MODULES ####

# Use default timestamp format
module(load="builtin:omfile" Template="RSYSLOG_TraditionalFileFormat")

module(load="imuxsock"    # provides support for local system logging (e.g. via logger command)
       SysSock.Use="off") # Turn off message reception via local log socket;
                          # local messages are retrieved through imjournal now.
module(load="imjournal"             # provides access to the systemd journal
       UsePid="system" # PID nummber is retrieved as the ID of the process the journal entry originates from
       StateFile="imjournal.state") # File to store the position in the journal

# Include all config files in /etc/rsyslog.d/
include(file="/etc/rsyslog.d/*.conf" mode="optional")

#module(load="imklog") # reads kernel messages (the same are read from journald)
#module(load="immark") # provides --MARK-- message capability

# Provides UDP syslog reception
# for parameters see http://www.rsyslog.com/doc/imudp.html
module(load="imudp") # needs to be done just once
input(type="imudp" port="514")

# Provides TCP syslog reception
# for parameters see http://www.rsyslog.com/doc/imtcp.html
#module(load="imtcp") # needs to be done just once
#input(type="imtcp" port="514")

#### RULES ####

# Log all kernel messages to the console.
# Logging much else clutters up the screen.
#kern.*                                                 /dev/console

# Log anything (except mail) of level info or higher.
# Don't log private authentication messages!
*.info;mail.none;authpriv.none;cron.none                /var/log/messages

# The authpriv file has restricted access.
authpriv.*                                              /var/log/secure

# Log all the mail messages in one place.
mail.*                                                  -/var/log/maillog

# Log cron stuff
cron.*                                                  /var/log/cron

# Everybody gets emergency messages
*.emerg                                                 :omusrmsg:*

# Save news errors of level crit and higher in a special file.
uucp,news.crit                                          /var/log/spooler

# Save boot messages also to boot.log
local7.*                                                /var/log/boot.log

# Save haproxy log
local2.*                                                /var/log/haproxy/haproxy.log
if $syslogtag == "haproxy" then                         /var/log/haproxy/haproxy.log

# ### sample forwarding rule ###
#action(type="omfwd"
# # An on-disk queue is created for this action. If the remote host is
# # down, messages are spooled to disk and sent when it is up again.
#queue.filename="fwdRule1"       # unique name prefix for spool files
#queue.maxdiskspace="1g"         # 1gb space limit (use as much as possible)
#queue.saveonshutdown="on"       # save messages to disk on shutdown
#queue.type="LinkedList"         # run asynchronously
#action.resumeRetryCount="-1"    # infinite retries if host is down
# # Remote Logging (we use TCP for reliable delivery)
# # remote_host is: name/ip, e.g. 192.168.0.1, port optional e.g. 10514
#Target="remote_host" Port="XXX" Protocol="tcp")
EOF
```

включить модуль imudp в секции MODULES  
  
&lt;!-- TODO(review): изображение 189210292.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

добавить новое правило в секцию правил RULES

&lt;!-- TODO(review): изображение 189210291.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

- внести изменения в конфигурацию haproxy в дополнительном файле конфигурации http.cfg

&lt;!-- TODO(review): изображение 189210290.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

- перезапустить сервисы rsyslog и haproxy

**1b) Внести корректировку в настройки логирования** **ostor-****agent:**

выставить уровень логирования 9 (по-умолчанию 4)

vim /var/lib/ostor/ostor-agent.cfg  
  
&lt;!-- TODO(review): изображение 189210289.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

Перезапустить сервис ostor-agentd

**2. Трассировка запроса через Шлюз** **S3**

:::danger

Предварительно должны на ПАК МХД.О должны быть настроены:  
1) Тенант  
2) Бакет в тенанте  
3) Подключение внешнего клиента к тенанту. Внешний клиент находится вне сетевого контура ПАК

:::

:::danger

В качестве внешнего клиента в данном пример используется WINSCP, настроенный на ноутбуке (copy: Как подключить bucket к WINSCP для интерактивного обмена данными c кластером S3&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «copy_ Как подключить bucket к WINSCP для интерактивного обмена данными c кластером S3.md» -->) . В трассировке будет отслеживаться загрузка файла в бакет

:::
**Копируем файл в бакет:**

&lt;!-- TODO(review): изображение 189210288.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

Предполагаемый маршрут клиентского запроса S3:

**client->s3proxy-server.service(gwnode)->haproxy(gwnode)->nginx(stornode)->s3gw(stornoe)->ns/os(stornode)**

Ноды шлюза: **keepalived -> s3gateway-proxy-service -> haproxy**

Ноды хранения:

**nginx -> S3gw -> OS/NS**

Данные логов по маршруту:

- **s3gateway-proxy-service (gwnode)** - смотрим на ноде Шлюза, которая имеет статус MASTER в keepalived

**cat /var/log/skala-s3gw-proxy/proxy.log**

&lt;!-- TODO(review): изображение 189210287.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

- **haproxy (gwnode)**

**cat /var/log/haproxy/haproxy.log** - смотрим на ноде Шлюза, которая имеет статус MASTER в keepalived

```
  

```

&lt;!-- TODO(review): изображение 189210285.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

- **nginx (stornode)  
    
  cat /var/log/nginx/\<VOL\_ID\>\_\<Tenant\_FQDN\>.log** - смотрим на всех нода хранилища vstorage и кластера S3 ostor

&lt;!-- TODO(review): изображение 189210284.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

&lt;!-- TODO(review): изображение 189210283.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

- логи сервисов S3 (S3GW, NS, OS)  
    
  **ostor-ctl agent-status -V \<VOL\_ID\>  
  zstdcat /var/log/ostor/S3GW-\*.log.zst****zstdcat /var/log/ostor/NS-\*.log.zst**  
  **zstdcat /var/log/ostor/OS-\*.log.zst**&lt;!-- TODO(review): изображение 189210282.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

**zstdcat S3GW-800000000000004a.log.zst**

Можно использовать фильтрацию grep по:

- \<SVC\_ID\>

- \<bucket\_name\>

- \<aws\_access\_key\_id\>

etc.

&lt;!-- TODO(review): изображение 189210281.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->
