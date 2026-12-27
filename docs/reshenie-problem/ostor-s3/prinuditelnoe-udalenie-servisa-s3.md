---
title: "Принудительное удаление сервиса S3"
description: "Материал по машине МХД.О: принудительное удаление сервиса s3."
sidebar_position: 40
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

:::warning

Показания к применению

В случае сбоев при развертывании, или конфигурировании невозможно перенастроить сервис, или удалить.

:::
## Очистка базы данных

**Подключение к базе данных**

```bash
su - vstoradmin
cd ~
psql

```

**Очистка базы данных**

```sql
delete from s3_nodes;
delete from s3_clusters;
```

## Удаление файлов

**Указанные действия необходимо выполнить на каждом сервере, где ранее разворачивался кластер S3.**

```bash
systemctl stop ostor-cfgd
systemctl disable ostor-cfgd
systemctl stop ostor-agentd
systemctl disable ostor-agentd
rm -f /var/lib/ostor/name
rm -f /var/lib/ostor/cluster_data
rm -f /var/lib/ostor/cluster_data_cl
rm -rf /var/lib/ostor/configuration
rm -rf /var/lib/ostor/services/0000000000000000/hosts.cache
rm -rf /var/lib/ostor/services/0000000000000000/vols.cache
```

**Выполняем только на одном**

```bash
rm -rf /mnt/vstorage/vols/ostor/
```

**Указанные действия необходимо выполнить на каждом сервере, где ранее разворачивался кластер S3.**

```bash
for ip in $(seq 70 134); do sshpass -p '<Пароль пользователя root>' ssh -o "StrictHostKeyChecking=no" root@172.29.18.$ip "echo '##########################';hostname;\
systemctl stop ostor-cfgd; systemctl disable ostor-cfgd;\
systemctl stop ostor-agentd; systemctl disable ostor-agentd;\
rm -f /var/lib/ostor/name;\
rm -f /var/lib/ostor/cluster_data;\
rm -f /var/lib/ostor/cluster_data_cl;\
rm -rf /var/lib/ostor/configuration;\
rm -rf /var/lib/ostor/services/0000000000000000/hosts.cache;\
rm -rf /var/lib/ostor/services/0000000000000000/vols.cache; sleep 1"; done
```

**Выполняем только на одном**

```bash
for ip in 70; do sshpass -p '<Пароль пользователя root>' ssh -o "StrictHostKeyChecking=no" root@172.29.18.$ip "echo '##########################';hostname;\
rm -rf /mnt/vstorage/vols/ostor/"; done
```

:::tip

Описание значений

В приведенном примере действия выполняются с серверами из сети 172.29.18.\[70-134\].

Для авторизации по паролю в цикле, потребуется утилита - "sshpass"

:::
