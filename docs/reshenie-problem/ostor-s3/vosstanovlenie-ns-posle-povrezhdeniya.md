---
title: "Восстановление сервиса NS после повреждения системных данных"
description: "Материал по машине МХД.О: восстановление сервиса ns после повреждения системных данных."
sidebar_position: 10
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

Метод предполагает потерю поврежденных данных. Будут удалены ссылки на объекты, сами объекты удалятся не будут из сервисов OS.

Выделяем сервер для проведения работ, для это фиксируем список сервисов размещенных на выбранном сервере

**Список сервисов**

```bash
ostor-ctl agent-status | grep $(cat /etc/vstorage/host_id) | grep -v S3GW
```

:::danger

Предварительная настройка балансировщика

Переводим выбранный сервер на балансировщике в режим "drain", убеждаемся что сервер больше не обрабатывает пользовательские запросы. Для этого отслеживаем активные соединения backend сервера в статистике haproxy

:::
- Освобождаем сервер под тех. работы от сервисов S3  

  **Переносим роли кластера s3 на соседние сервера**

  ```shell
  export HOSTS=$(shaman stat | grep Active | grep -v $(cat /etc/vstorage/host_id) | rev | awk '\{print $2\}' | rev)
  export SERVICES=$(ostor-ctl agent-status | grep $(cat /etc/vstorage/host_id) | grep -v S3GW | awk '\{print $2\}')
  for i in $SERVICES ; do ostor-ctl bind -S $i -H $(shuf -e $HOSTS -n 1) ;done
  ```
- Останавливаем на сервере для тех. работ сервис nginx  

  ```shell
  systemctl stop nginx.service
  ```
- Мигрируем поврежденный сервис NS на сервер для проведения тех. работ
- Останавливаем ostor-agentd на этом сервере  

  ```shell
  systemctl stop ostor-agentd.service
  ```
- Создаем резервную копию каталога cp /mnt/vstorage/vols/ostor/\<Vol\_ID тенанта\>/services/\<ID сервиса NS\>/ /mnt/vstorage/vols/ostor/\<Vol\_ID тенанта\>/services/\<ID сервиса NS\>-backup
- Запускаем проверку индексного файла ostor-dbg chk-index /mnt/vstorage/vols/ostor/010000000000000e/services/0800000000000b18/ -t ns -a  
  &gt; [!IMPORTANT]
  &gt; Признаком повреждения индексного файла
  >
  &gt; Наличие в выводе текста "invalid objects found", говорит о наличии поврежденных узлов в индексном файле сервиса. Для восстановления работоспособности сервиса, необходимо удалить обнаруженные поврежденные узлы.

    

  **Удаление поврежденных узлов**

  ```shell
  ostor-dbg -f chk-index /mnt/vstorage/vols/ostor/010000000000000e/services/0800000000000b18/ -t ns
  ```
- Выполняем сброс журнала для применения выполненных действий  

  **Сброс журнала сервиса NS**

  ```shell
  ostor-ctl dump-journal -M make-cb -e -t ns -j /mnt/vstorage/vols/ostor/010000000000000e/services/0800000000000b18/journal 
  ```
- Запускаем ostor-agentd на этом сервере  

  ```shell
  systemctl start ostor-agentd.service
  ```
- Проверяем что сервис NS успешно запустился  

  ```shell
  ostor-ctl agent-status | grep 0800000000000b18
  ```
- В случае если сервис успешно запустился и Uptime стабильно растет, выполняем тестовые запросы в корзину в зоне ответственности этого сервиса
- Выполняем перераспределение сервисов s3 меду серверами  

  ```shell
  ostor-rebalance
  ```
- Запускам сервис nginx  

  ```shell
  systemctl start nginx.service
  ```
- Выводим сервер из режима drain в haproxy

:::danger

Восстановление сервиса в случае сбоя при попытке его ремонте

Восстановление выполняется средствами копирования из резервной копии при выключенном сервисе "ostor-agentd.service"

```
  

```

:::
