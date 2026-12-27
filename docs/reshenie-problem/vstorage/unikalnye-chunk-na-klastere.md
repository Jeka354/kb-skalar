---
title: "Уникальные chunk на кластере хранения"
description: "Материал по машине МХД.О: уникальные chunk на кластере хранения."
sidebar_position: 30
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

В случае выявления на сервисах CS уникальных chunk(в выводе vstorage top столбец "UNIQUE") их настройку избыточности необходимо исправить.

## Возможные риски уникальных chunk

- потеря данных в случае выхода из строя домена отказа, без возможности их восстановления отдельно от домена отказа
- повреждение сервисов кластера s3 из-за недоступности части системных фалов
- некорректное поведение кластера высокой доступности(HA) в случае выхода из строя узла с уникальными chunk

## Диагностика наличия уникальных chunk на кластере хранения

На примере **replicas=1:1,** для конфигураций EC необходимо учитывать **настройки отказоустойчивости** для конфигураций

- 1+0/\&lt;**настройки отказоустойчивости**\>
- 1+1/\&lt;**настройки отказоустойчивости**\>
- 1+2/\&lt;**настройки отказоустойчивости**\>

```
  

```

**Выполняется на одном сервере хранения**

```bash
export CNAME=$(cat /mnt/vstorage/.pstorage.info/clustername)
for i in $(find /mnt/vstorage/ -type f);do export SETTINGS=$(vstorage -c $CNAME get-attr $i 2> /dev/null ); if [[ "$SETTINGS" =~ replicas=1:1 ]] && [[ ! "$SETTINGS" =~ mds-storage=1 ]]; then echo "$i" ;fi; done
```

## Исправляем настройку избыточности

Устанавливаем для всех файлов с **replicas=1:1** значение **replicas=3:2**

:::danger

Уровень избыточности необходимо устанавливать с учетом целевого значения ПАК, определить его можно исходя из проектных значений ПАК

:::
**Выполняется только на одном сервере хранения**

```bash
export CNAME=$(cat /mnt/vstorage/.pstorage.info/clustername)
for i in $(find /mnt/vstorage/ -type f);do export SETTINGS=$(vstorage -c $CNAME get-attr $i 2> /dev/null ); if [[ "$SETTINGS" =~ replicas=1:1 ]] && [[ ! "$SETTINGS" =~ mds-storage=1 ]]; then vstorage -c $CNAME set-attr $i replicas=3:2 2> /dev/null;fi; done
```

## Проверяем результат выполненной работы

### шаг 1

**Результат выполнения команды должен содержать пустой вывод**

```bash
export CNAME=$(cat /mnt/vstorage/.pstorage.info/clustername)
for i in $(find /mnt/vstorage/ -type f);do export SETTINGS=$(vstorage -c $CNAME get-attr $i 2> /dev/null ); if [[ "$SETTINGS" =~ replicas=1:1 ]] && [[ ! "$SETTINGS" =~ mds-storage=1 ]]; then echo "$i" ;fi; done
```

### шаг 2

**Третий столбец должен состоять из 0-лей**

```bash
export CNAME=$(cat /mnt/vstorage/.pstorage.info/clustername)
vstorage -c $CNAME stat -a | grep active | grep -v CS | awk '{print $1"--"$2"--"$7}'
```

```
1610--active--0
1611--active--0
1612--active--0
1613--active--0
```

:::danger

Важная настройка которую необходимо избегать

Фалы с настройкой mds-storage=1, не требуют репликации выше 1:1, данных хранятся в сервисе MDS.

:::
