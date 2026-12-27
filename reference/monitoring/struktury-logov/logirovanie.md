---
title: "Логгирование"
description: "Материал по машине МХД.О: логгирование."
sidebar_position: 10
tags: [reference]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->


**Планируемые изменения:**  
&lt;!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID 126427897) -->

## Общая информация

### Системные логи

/var/log/skala-s3gw-control/control.log

Для отображения используется отдельная закладка. доступная по кнопке "Аудит системы"

### Логи тенанта

/var/log/skala-s3gw-control/control.log

Для отображения используется отдельная закладка. доступная по кнопке "Аудит тенанта" при выбранном тенанте

К этим логам принадлежат все записи, со значение IDТенанта в записи = 0

### Логи прокси сервера

/var/log/skala-s3gw-proxy/proxy.log

### Представление

Глобальный лог и логи тенанта показываются на закладках по кнопке аудит.

Закладки называются так:

1) Аудит системы

2) Аудит тенанта

По правам доступа так:

1) глобальный администратор имеет доступ к закладке "Аудит системы".

2) администратор тенанта имеет доступ к закладкам "Аудит тенанта".

3) в случае если администратор имеет роль глобального админа и тенанта, то он имеет доступ к закладке "Аудит тенанта" и к  "Аудит системы"

### Разделитель

Разделение между столбцами в лог файле равно 4 пробелам.

## Логирование действий в модуле управления

Подробное описание:  
[copy: Структура логов сервисов Спектр.S3](/reference/monitoring/struktury-logov/struktura-logov-spektr-s3)

### Данные обязательные для сохранения в логах:

- log\_level - уровень журналирования;
- datetime - дата и время запроса, в т.ч. с микросекундами;
- facility — категория подсистемы, сгенерировавшей сообщение журнала;
- oper\_id - номер (уникальный идентификатор) Действия;
- oper\_name\_eng - наименование события безопасности;
- tenant\_id — идентификатор тенанта;
- client\_ip – IP-адрес клиента;
- client\_port – порт клиента;
- user\_email - E‑mail пользователя — субъекта операции (логин пользователя);
- object\_name - Имя объекта (Tenant/Bucket/User + конкретный идентификатор);
- user\_roles - роли пользователя в момент операции;status\_with\_error – Статус операции (LogSuccess / LogFailed) + текст ошибки в скобках;
- oper\_name\_ru – наименование операции на русском языке;
- protocol\_version - версия протокола (HTTP/REST);
- request\_time- время обработки запроса, мс;
- response\_size\_bytes - размер ответа в байтах.

### Форматы сохранения

**Уникальный порядковый номер записи образуется по следующей схеме:**

**ХХYY**, где

- XX- определяют объект над которым производилась операция:

  - 01 – Тенант;
  - 02 – Корзина;
  - 03 – Пользователь;
  - 04 – Ключ.
  - 05 – Второй ключ.
  - 06 – Acl.
  - 07 – Сессия
  - 08 - Лог тенанта
  - 09 - Служебное
  - 10 - Квота
  - 11 - Сервер
  - 12 - Диск
  - 13 - Лицензия
  - 14 - Сетевой интерфейс
  - 15 - Журнал
  - 16 - Квота тенанта
  - 17 - RedundacyLvl
  - 18 - Роли
  - 19 - Дамп
  - 20 - Мтлс тенанта
  - 21 - Системный лог
  - 22 - Информация о сервере
  - 23 - Сервер S3
  - 24 - Режим обслуживания сервера
  - 25 - Мтлс Сертификат
  - 26 - Права редактирования сертификатов тенанта
  - 27 - Пользовательские права
  - 28 - Георепликация корзины
  - 29 - Конфгурация георепликации тенанта
- YY – определяют тип действие которое происходило:

  - 01 – Создание
  - 02 – Изменение
  - 03 – Удаление
  - 04 – Блокировка
  - 05 – Перевыпуск
  - 06 - Получение
  - 07 - Получение списка
  - 08 - Проверка
  - 09 - Активация
  - 10 - Включение
  - 11 - Отключение

**Формат времени:**

Пример описания: 2025/03/27 13:40:44.763455

### **Регистрируемые события**

Пример записей:

/var/log/skala-s3gw-control/control.log

```
INFO   2025/03/25 12:24:35.499295    local0   0602   UpdateAcl   15   192.168.191.1   55980   pmaksimchenko   send(testdemo@user.ru:11111)   (TenantAdmin_mtls.skala.edu TenantAdmin_autotest.88.loc TenantAdmin_demo.demo.loc TenantAdmin_autotest.199.loc TenantAdmin_autotest.49.loc TenantAdmin_s33.skala-r.loc TenantAdmin_autotest.156.loc Admin TenantAdmin_autotest.56.loc TenantAdmin_s13.skala-r.loc TenantAdmin_autotest.08.loc TenantAdmin_autotest.90.loc TenantAdmin_autotest.18.loc TenantAdmin_autotest.149.loc TenantAdmin_autotest.155.loc TenantAdmin_s1.skala-r.loc TenantAdmin_autotest.57.loc TenantAuditor_demo.demo.loc)   SUCCESS   "Изменение безопасности корзины" 
 
INFO   2025/03/25 12:24:39.818296    local0   0203   DeleteBucket   15   192.168.191.1   55996   pmaksimchenko   send   (TenantAdmin_mtls.skala.edu TenantAdmin_autotest.88.loc TenantAdmin_demo.demo.loc TenantAdmin_autotest.199.loc TenantAdmin_autotest.49.loc TenantAdmin_s33.skala-r.loc TenantAdmin_autotest.156.loc Admin TenantAdmin_autotest.56.loc TenantAdmin_s13.skala-r.loc TenantAdmin_autotest.08.loc TenantAdmin_autotest.90.loc TenantAdmin_autotest.18.loc TenantAdmin_autotest.149.loc TenantAdmin_autotest.155.loc TenantAdmin_s1.skala-r.loc TenantAdmin_autotest.57.loc TenantAuditor_demo.demo.loc)   SUCCESS   "Удаление корзины"  

INFO   2025/03/25 12:45:03.550023    local0   0703   DeleteSession   0   192.168.191.1   37512   pmaksimchenko   NONE   (TenantAdmin_mtls.skala.edu TenantAdmin_autotest.88.loc TenantAdmin_demo.demo.loc TenantAdmin_autotest.199.loc TenantAdmin_autotest.49.loc TenantAdmin_s33.skala-r.loc TenantAdmin_autotest.156.loc Admin TenantAdmin_autotest.56.loc TenantAdmin_s13.skala-r.loc TenantAdmin_autotest.08.loc TenantAdmin_autotest.90.loc TenantAdmin_autotest.18.loc TenantAdmin_autotest.149.loc TenantAdmin_autotest.155.loc TenantAdmin_s1.skala-r.loc TenantAdmin_autotest.57.loc TenantAuditor_demo.demo.loc)   SUCCESS   "Автологаут пользователя" 
```

### Дебаг режим

В данный момент дебаг режим существует только в модуле управления.

При включении, начинает записывать GET запросы в лог.

Дальнейшие доработки планируются в &lt;!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID 126427897) -->

Дебаг режим настраивается в конфиг файле /opt/skala-r/s3gateway/s3gateway.config.json

```java
"logger" : {
    "control_facility": "local0",
    "control_debug": false,
    "proxy_facility": "local0",
    "proxy_debug": false
  },
```

### Вывод логов в модуле управления

В модуле управления для вывода логов используются файлы с событиями (/var/log/skala-s3gw-control/control.log\*)  
Данные из архивов не отображаются.

## Логирование действий в прокси сервере

### Данные обязательные для сохранения в логах

- log\_level - уровень журналирования;
- datetime - дата и время запроса, в т.ч. с микросекундами;
- facility - категория подсистемы, сгенерировавшей сообщение журнала;
- log\_id - ID записи;
- access\_key - Access Key;
- client\_ip - IP-адрес, с которого был запрос;
- host\_ip - узел сервера backend, обработавший запрос;
- host\_port – порт сервера backend;
- status\_code – HTTP-код возврата;
- action – тип S3 операции;
- bucket – имя корзина;
- object – объект корзины;
- fqdn – FQDN тенанта;
- user\_agent - User‑Agent клиента;
- x\_amz\_request\_id - Идентификатор запроса на стороне S3.;
- etag - ETag объекта.;
- user\_acl – ACL права пользователя.
- http\_x\_amz\_acl - ACL из заголовка X‑Amz‑Acl;
- Sent\_http\_x\_amz\_err\_code - код ошибки X‑Amz, отправленный клиенту.;
- oper\_status - статус операции (успех/ошибка + текст);
- bytes\_sent - байты, отправленные клиенту.;
- bytes\_received - байты, полученные от клиента.;
- duration\_ms – длительность операции, мс;
- x\_request\_id - внутренний ID запроса;
- x\_amz\_req\_time\_micros - время запроса в микросекундах (S3).  
    
  Пример записей:

```
INFO   2025/03/27 11:29:47.037438    local0   000000000006   90b03256bf9be79bWJ1U   192.168.191.1   192.168.191.155   443   200   PutObject   test   testfile.txt   s33.skala-r.loc   "aws-cli/2.0.30 Python/3.7.7 Windows/10 botocore/2.0.0dev34"   80000000000001070003b5dc6365cbef   "ce59ae5abffba96e11d60cffe39ac011"   NONE   NONE   NONE   SUCCESS   104857676   547   84518   NONE  

INFO   2025/03/27 11:30:03.751349    local0   000000000007   f5cc82e9a49f0689PAJK   192.168.191.1   192.168.191.155   443   200   PutObject   test0   pic.png   s99.skala-r.loc   "aws-cli/2.19.5 md/awscrt#0.22.0 ua/2.0 os/windows#10 md/arch#amd64 lang/python#3.12.6 md/pyimpl#CPython cfg/retry-mode#standard md/installer#exe md/prompt#off md/command#s3api.put-object"   80000000000000ef0000a77698a052c5   "7b6166324dc52f374d908e03602b1daf"   NONE   NONE   NONE   SUCCESS   78   544   110   NONE    53493
```

### Дебаг режим

Доработки планируются в &lt;!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID 126427897) -->

~~Дебаг режим настраивается в конфиг файле /opt/skala-r/s3gateway/s3gateway.config.json~~

```java
"logger" : {
    "control_facility": "local0",
    "control_debug": false,
    "proxy_facility": "local0",
    "proxy_debug": false
  },
```

~~При установке proxy\_debug в true, ошибочные операции начинают записываться с сообщением о причине ошибки.~~

## Ротация

Файл: /etc/logrotate.d/skala-s3gw:

**/etc/logrotate.d/skala-s3gw**

```java
/var/log/skala-s3gw-proxy/proxy.log {
    create 0640 s3gw_endpoint s3gw
    compress
    delaycompress
    daily
    rotate 93
    missingok
    notifempty
    postrotate
        pkill -10 -u s3gw_endpoint
    endscript
}
/var/log/skala-s3gw-control/control.log {
    create 0640 s3gw_admin s3gw
    compress
    delaycompress
    daily
    rotate 93
    missingok
    notifempty
}
```

## Rsyslog

Логи прокси сервера и модуля управления имеют возможность отправляться во внешние системы.

Настройка осуществляется в файле /opt/skala-r/s3gateway/s3gateway.config.json

```java
"rsyslog": {
    "control_rsyslog_url": "127.0.0.1:514/tcp",
    "proxy_rsyslog_url": "127.0.0.1:514/udp"
  },
```

Имеется возможность соединения по TCP/UDP .

Для применения изменений, необходимо перезапустить соответствующие компоненты.

- При успешном соединении с proxy\_rsyslog\_url во время перезапуска прокси сервера будет выведено "connection to rsyslog is established".
- Соединение с control\_rsyslog\_url для модуля управления провереятся при каждом логгируемом действии. В случае ошибки выводится "failed connect to rsyslog"

##  Модуль для динамического изменения настроек логгирования. Путь: internal/logger/configurator.go

Модуль позволяет редактировать настройки логгирования без перезагрузки сервисов. Для этого используем отдельный интерфейс  взаимодействия **unix socket**.

Для каждого сервиса реализован отдельный сокет (пути задаем константами)

- /var/run/skala-s3gw-proxy/s3proxy.sock
- /var/run/skala-s3gw-control/s3control.sock

**права на папки:**

```go
drwxr-xr-x.  2 s3gw_admin    s3gw skala-s3gw-control drwxr-xr-x.  2 s3gw_endpoint s3gw skala-s3gw-proxy
```

**права на сокеты:**

```go
srw-------.  1 s3gw_admin s3gw_admin s3control.sock srw-------.  1 s3gw_endpoint s3gw_endpoint s3proxy.sock
```

**Cписок доступных действий:**

file-logging true/false --- изменяет статус записи в файл   
facility |string| --- изменяет значение facility   
debug |true/false| --- изменяет статус дебаг режима   
rsyslog-logging |true/false| --- изменяет статус записи в rsyslog   
rsyslog-url |string| --- изменяет значение rsyslog\_url

log-level |info, debug, warn|– изменяет уровень логирования (по умолчанию info)

**Пример включения дебаг режима:**

`$ nc -U /var/run/skala-s3gw-control/control.socket
debug true`

При изменение настройки логгирования будет измененно ТЕКУЩЕЕ поведение.

---------------------------------------------------

При ошибке взаимодействия с модулем конфигурации будет выводиться соответсвующая ошибка и так же записываться в системный лог. ❓  **НЕОБХОДИМО ПРОВЕСТИ ВСТРЕЧУ И РАЗОБРАТЬСЯ С ТЕМ,  ЧТО И КУДА МЫ ПИШЕМ ПРИ ИЗМЕНЕНИИ КОНФИГУРАЦИИ ЧЕРЕЗ КОНФИГУРАТОР**

**--------------------------------------------------**

**Вопросы:**

**Необходимо  обсудить реализацию при которой не даем отключать запись в файл и в rsyslog одновременно.**❓

## Конфиг

При попытке использования старых версий конфигураций в части логгирования, в journalctl выводится:

**"old configuration structure detected. Configuration update is required"**  
при этом, функционал логгирования продолжает штатно работать.

Конфигурационный файл - без версионирования.

```go
"logger" : {
    "control": {
      "file_logging": true,
      "facility": "local0",
      "debug": false,
      "rsyslog": {
        "enable": true,
        "rsyslog_url": "127.0.0.1:514/tcp"
      }
    },
    "proxy": {
      "file_logging": true,
      "facility": "local0",
      "debug": false,
      "rsyslog": {
        "enable": true,
        "rsyslog_url": "127.0.0.1:514/tcp"
      }
    }
  },
```

```
  

```
