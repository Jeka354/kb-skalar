---
title: "Работа с логами компонентов ПАК"
description: "Материал по машине МХД.О: работа с логами компонентов пак."
sidebar_position: 70
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §7 исходника «copy_ Базовая диагностика МХД.О.md»; проверить связность и заголовок -->

## Сервер с ролью "Хранилище"

systemctl status ostor-cfgd.service - /var/log/ostor/ostorcfgd.log.zst, для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless

systemctl status ostor-agentd.service -/var/log/ostor/ostor-agent.log.zst, для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless

systemctl status s3gateway-ostor-server.service - файл с логами отсутствует, события фиксируются в системном журнале, просмотреть содержимое журнала можно командой "journalctl -xeu s3gateway-ostor-server"

systemctl status vstorage-csd.\&lt;имя кластера хранения\>.\*.service - /var/log/vstorage/skala-edz1/cs-\&lt;уникальный идентификатор сервиса\>/cs.log.zst, для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless. /var/log/vstorage/skala-edz1/cs-\&lt;уникальный идентификатор сервиса\>/fatal.log, содержит сообщения о критическом сбое в работе сервиса в текстовом формате.

systemctl status vstorage-mdsd.\&lt;имя кластера хранения\>.\*.service - /var/log/vstorage/skala-edz1/mds-\&lt;уникальный идентификатор сервиса\>/mds.log.zst, для работы с файлом лога потребуется одна из утилит: zstdcat, zstdgrep, zstdless. /var/log/vstorage/skala-edz1/mds-\&lt;уникальный идентификатор сервиса\>/fatal.log, содержит сообщения о критическом сбое в работе сервиса в текстовом формате.

systemctl status nginx.service - /var/log/nginx/error.log - лог содержащий критические ошибки сервиса, в текстовом формате. /var/log/nginx/access.log - лог содержащий информацию о пользовательских запросах поступающих на сервер, в текстовом формате. /var/log/nginx/\&lt;уникальный идентификатор тенанта(vol\_id)\>.log - лог содержащий информацию о пользовательских запросах поступающих к тенанту, в текстовом формате.

## Сервер с ролью "Балансировщик"

systemctl status s3gateway-control-server.service - /var/log/skala-s3gw-control/control.log - файл содержит информацию о действиях пользователя в web интерфейсе "СпектрS3" в текстовом виде

systemctl status s3gateway-proxy-server.service - /var/log/skala-s3gw-proxy/proxy.log - файл содержит информацию в текстовом вида о поступивших запросах  и итогом их обработки

systemctl status s3gateway-compression-server.service - файл с логами отсутствует, события фиксируются в системном журнале, просмотреть содержимое журнала можно командой "journalctl -xeu s3gateway-compression-server"

systemctl status nginx.service - /var/log/nginx/error.log - лог содержащий критические ошибки сервиса, в текстовом формате. /var/log/nginx/access.log - лог содержащий информацию о пользовательских запросах поступающих на сервер, в текстовом формате.

systemctl status haproxy.service -  /var/log/haproxy/haproxy.log -  структура: Структура лог файлов nginx и haproxy&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Структура лог файлов nginx и haproxy.md» -->

```
  

```

systemctl status keepalived.service - файл с логами отсутствует, события фиксируются в системном журнале, просмотреть содержимое журнала можно командой "journalctl -xeu keepalived"

## Сбор системных логов, сервер с ролью "Хранилище"

tar czf vstorage\_logs.tgz /var/log/vstorage/\*/mds\*/mds.log.zst

tar czf ostor\_logs.tgz /var/log/ostor/\*.log.zst

## Трассировка запроса по логам

Трассировка S3 запроса уже описана статье, в разделе&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Базовая диагностика МХД.О.md» -->

```
  

```
