---
title: "Ошибка георепликации «epoch not found OBJ_REPLICATE»"
description: "Материал по машине МХД.О: ошибка георепликации «epoch not found obj_replicate»."
sidebar_position: 90
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

**СТАТЬЯ НАПИСАНА В РАМКАХ ЗАДАЧИ:** [[MHD-661]](https://jira.skala-r.ru/browse/MHD-661?src=confmacro)

## Проблема

Возникает из-за архитектуры георепликации. Сервис репликатор обрабатывает задачи, приоритизируя их, таким образом задача с более низким приоритетом заблокирована задачей с высоким приоритетом. 

В случае когда имеется N(≥ 3)  кластеров, после потери связи с любым из кластеров, корзина перестает реплицировать своё содержимое. В журнале сервиса георепликации получаем ошибку "epoch not found OBJ\_REPLICATE"

Вывод журнала сервиса репликации

```java
[root@01-STOR-01 ostor]# zstdgrep "epoch not found OBJ_REPLICATE" *.zst 
GR-800000000000009.log.zst:2026-05-20 22:17:16.313 [TASK] epoch not found OBJ_REPLICATE test/aud_new.sh
GR-800000000000009.log.zst:2026-05-20 22:17:16.314 [TASK] epoch not found OBJ_REPLICATE test/skala^r.rtsz
GR-800000000000009.log.zst:2026-05-20 22:17:58.657 [TASK] epoch not found OBJ_REPLICATE test/vstor03.txt
GR-800000000000009.log.zst:2026-05-20 22:17:58.657 [TASK] epoch not found OBJ_REPLICATE test/vstor01.txt
GR-800000000000009.log.zst:2026-05-20 22:17:58.657 [TASK] epoch not found OBJ_REPLICATE test/balancer.txt
GR-800000000000009.log.zst:2026-05-20 22:17:58.657 [TASK] epoch not found OBJ_REPLICATE test/vstor02.txt
GR-800000000000009.log.zst:2026-05-20 22:17:58.657 [TASK] epoch not found OBJ_REPLICATE test/dmesg
GR-800000000000009.log.zst:2026-05-20 22:17:58.657 [TASK] epoch not found OBJ_REPLICATE test/aud_new.sh
GR-800000000000009.log.zst:2026-05-20 22:17:58.657 [TASK] epoch not found OBJ_REPLICATE test/skala^r.rtsz
```

## Решение

#### a. В случае долговременной(более одной минуты) недоступности одного из кластеров необходимо исключить его из конфигурации репликации, чтобы успешно завершить процесс репликации.

1. Получить уникальный идентификатор кластера S3 который нужно исключить из георепликации по пути /mnt/vstorage/vols/ostor/\<VOL\_ID\>/control/geo/self
   &gt; [!IMPORTANT]
   &gt; \<VOL\_ID\> - значение для каждого тенанта в кластере уникально, на разных кластерах не уникально. Для его определения на сервере хранения необходимо выполнить команду
   >
   &gt; **Поиск VOL\_ID тенанта**
   >
   &gt; ```shell
   &gt; grep 'server_name' /etc/nginx/conf.d/*.conf -H
   &gt; ```
   >
   &gt; Пример полученных значений
   >
   &gt; /etc/nginx/conf.d/s3-gateway-0100000000000005.conf:     server\_name test1.skala-r.loc;  
   &gt; /etc/nginx/conf.d/s3-gateway-0100000000000007.conf:     server\_name autotest.90.loc;  
   &gt; /etc/nginx/conf.d/s3-gateway-010000000000000a.conf:     server\_name s33.skala-r.loc;
   >
   &gt; Из чего фиксируем что VOL\_ID test1.skala-r.loc - 0100000000000005, autotest.90.loc - 0100000000000007, s33.skala-r.loc - 010000000000000a
2. Удалить идентификатор полученный в п.1 на **всех** кластерах, участвующих в георепликации. Файлы для изменения находятся по пути:
   &gt; [!IMPORTANT]
   &gt; /mnt/vstorage/vols/ostor/ \<VOL\_ID\>/control/geo/cluster
   >
   &gt; /mnt/vstorage/vols/ostor/\<VOL\_ID\>/control/geo/sites                #Необходимо удалить весь блок, относящийся к недоступному кластеру
   >
   &gt; &lt;!-- TODO(review): изображение 189209953.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->Конфигурационный файл clusters. В данном примере требуется удаление кластера с идентификатором "a89ba5f4e3d9eb8e"
   >
   &gt; &lt;!-- TODO(review): изображение 189209952.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->Конфигурационный файла sites. В данном примере требуется удаление кластера с идентификатором "a89ba5f4e3d9eb8e" удаляются строки UID,NAME,ACCESS\_KEY,SECRET\_ACCESS\_KEY,URL
3. Выполняем перечитывание конфигурации георепликации на оставшихся кластерах, где вносили изменения, командой:

   ```shell
    ostor-s3-admin reload-gr-config -V \<VOL_ID\>
   ```
4. Проверяем, на каких корзинах была включена георепликация, командой:

   ```shell
   ostor-s3-admin list-all-buckets -V \<VOL_ID\>
   ```
5. Повторно включаем георепликацию на корзинах, которые ранее имели такую настройку командой:

   ```shell
   ostor-s3-admin gr-enable -V \<VOL_ID\> -b \<bucket-name\>
   ```

   &gt; [!IMPORTANT]
   &gt; Для повторного включения георепликации, можно воспользоваться скриптом. На вход скрипта нужно передать \<VOL\_ID\>.
   >
   &gt; **Пример запуска скрипта**
   >
   &gt; ```shell
   &gt; [root@01-STOR-01 geo]# ./gr-rerun.sh 0100000000000003 
   &gt; Включение георепликации для корзины: bucket-test1
   &gt; Включение георепликации для корзины: bucktest-test2
   &gt; Включение георепликации для корзины: test
   &gt; Включение георепликации для корзины: test1
   &gt; Включение георепликации для корзины: test3
   &gt; Включение георепликации для корзины: test4
   &gt; ```
   >
   &gt; **Скрипт для повторного включения георепликации** Развернуть исходный код
   >
   &gt; ```shell
   &gt; #!/bin/bash
   &gt; if [ -z "$1" ]; then
   &gt;   echo "Запуск: $0 \<VOL_ID\>"
   &gt;   exit 1
   &gt; fi
   &gt; VOL_ID="$1"
   &gt; ostor-s3-admin list-all-buckets -V "$VOL_ID" | awk 'NR>1 &amp;&amp; $NF=="yes" \{print $1\}' \
   &gt;   | while read -r bucket; do
   &gt;       echo "Включение георепликации для корзины: $bucket"
   &gt;       ostor-s3-admin gr-enable -V "$VOL_ID" -b "$bucket"
   &gt;   done
   &gt; ```

#### b. При кратковременной потере связности(менее одной минуты) между узлами репликация будет приостановлена на всё время сбоя. Устранение подобных проблем должно решаться на уровне архитектуры сервиса.

## Возврат кластера в георепликацию

Добавление кластера в георепликацию производится по той же процедуре, что и первоначальная настройка при добавлении кластера в георепликацию по инструкции copy: Настройка Георепликации&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «copy_ Настройка Георепликации.md» -->
