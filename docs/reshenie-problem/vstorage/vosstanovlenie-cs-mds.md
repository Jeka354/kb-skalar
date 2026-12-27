---
title: "Восстановление сервисов CS и MDS после сбоя ввода-вывода"
description: "Восстановление сервиса фрагментов (CS) и сервиса метаданных (MDS) после сбоя ввода-вывода."
sidebar_position: 60
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §5, §6 исходника «copy_ Базовая диагностика кластера Хранения и S3.md»; проверить связность и заголовок -->

#### Восстановление сервиса CS после сбоя ввода вывода

:::warning

Признак наличия сервисов CS на которых произошел сбой

В случае наличия информации в выводе команды "vstorage -c \&lt;Имя кластера, пример skala-edz1\> top"

 CS nodes:  460 of 460 (452 avail, 0 inactive, 0 offline, 8 failed) - количество сервисов может отличаться

:::
**Выявляем сервис CS в котором произошел сбой**

```bash
vstorage -c <Имя кластера, пример skala-edz1> top
# переходим к просмотру сервисов CS, необходимо нажать кнопку "c"
```

<details>
<summary>Пример сообщений в журнале событий</summary>

TIME               SYS SEV MESSAGE

11-07-24 15:09:16  MDS ERR CS#1040 detected back storage I/O failure

11-07-24 15:09:16  MDS WRN CS#1039 is failed permanently and will not be used for new chunks allocation

11-07-24 15:09:16  MDS ERR CS#1039 detected back storage I/O failure

11-07-24 15:09:42  MDS INF Replication completed

11-07-24 15:17:27  MDS WRN CS#1251 have reported IO error on pushing chunk b725b of 'data.0', please check disks \[+2/60\]

11-07-24 15:17:27  MDS WRN CS#1251 is failed permanently and will not be used for new chunks allocation

11-07-24 15:17:27  MDS INF Replication started, 31 chunk(s) are queued (30 chunk(s) on failed CS#1251)

11-07-24 15:17:28  MDS ERR CS#1251 detected back storage I/O failure

11-07-24 15:17:44  MDS INF Replication completed

11-07-24 15:18:58  MDS WRN CS#1248 have reported IO error on verifying chunk 85968 of 'data.0', please check disks

11-07-24 15:18:58  MDS WRN CS#1248 is failed permanently and will not be used for new chunks allocation

11-07-24 15:18:58  MDS INF Replication started, 23 chunk(s) are queued (23 chunk(s) on failed CS#1248)

11-07-24 15:18:59  MDS ERR CS#1248 detected back storage I/O failure

11-07-24 15:19:02  MDS WRN CS#1240 have reported IO error on pushing chunk ba081 of 'os.j0', please check disks \[+...\]

11-07-24 15:19:02  MDS WRN CS#1240 is failed permanently and will not be used for new chunks allocation

11-07-24 15:19:02  MDS ERR CS#1240 detected back storage I/O failure

11-07-24 15:19:03  MDS WRN CS#1244 is failed permanently and will not be used for new chunks allocation

11-07-24 15:19:03  MDS ERR CS#1244 detected back storage I/O failure

11-07-24 15:19:27  MDS INF Replication completed

</details>

В таблице находимо найти сервисы CS, с значением столбца "STATUS"  - "failed"

```
CSID STATUS       SPACE  AVAIL REPLICAS   UNIQUE IOWAIT IOLAT(ms) QDEPTH HOST
  1037 failed      1.24TB 1.17TB       22        0     0%       0/0    0.0 pplss-s3ru-edz-01-01.delta.sbrf.ru
  1038 failed      1.24TB 1.17TB       42        0     0%       0/0    0.0 pplss-s3ru-edz-01-01.delta.sbrf.ru
  1039 failed      1.24TB 1.17TB       37        0     0%       0/0    0.0 pplss-s3ru-edz-01-01.delta.sbrf.ru
  1040 failed      1.24TB 1.17TB       25        0     0%       0/0    0.0 pplss-s3ru-edz-01-01.delta.sbrf.ru
  1240 failed      1.24TB 1.17TB       24        0     0%       0/0    0.0 pplss-s3ru-edz-01-01.delta.sbrf.ru
  1244 failed      1.24TB 1.17TB       18        0     0%       0/0    0.0 pplss-s3ru-edz-01-01.delta.sbrf.ru
  1248 failed      1.24TB 1.17TB       24        0     0%       0/0    0.0 pplss-s3ru-edz-01-01.delta.sbrf.ru
  1251 failed      1.24TB 1.17TB       31        0     0%       0/0    0.0 pplss-s3ru-edz-01-01.delta.sbrf.ru
```

Из таблицы видно что вышло из строя 8 сервисов фрагментов(CS), для их восстановления нам потребуется следующие данные из таблицы: столбец  "CSID" и "HOST". Из столбца "HOST" определяем сервер на котором произошел сбой, в нашем случае "pplss-s3ru-edz-01-01.delta.sbrf.ru" Подключаемся к серверу

**Список локальных сервисов CS**

```bash
vstorage -c <Имя кластера, пример skala-edz1> list-services -C
```

У сервисов CS имеющих значение поля "STATUS" - "failed" фиксируем точку монтирования - столбец таблицы "PATH"

```
CS      1037    enabled                 failed []           /dev/nvme1n3p1                 ScaleFlux CSDU5SPC38                     /vstorage/20ef2466-c0ee-49aa-8747-c1e9debc3c3e/data
CS      1038    enabled                 failed []           /dev/nvme0n3p1                 ScaleFlux CSDU5SPC38                     /vstorage/d74075df-bef4-466b-81ee-0254718999e7/data
CS      1039    enabled                 failed []           /dev/nvme1n4p1                 ScaleFlux CSDU5SPC38                     /vstorage/cb5812cc-93d2-46e2-8ce7-014d7235353f/data
CS      1040    enabled                 failed []           /dev/nvme1n2p1                 ScaleFlux CSDU5SPC38                     /vstorage/1122bd86-d5bd-47c2-bb1e-fd5eb99420bb/data
```

В нашем случае это значения: "/vstorage/20ef2466-c0ee-49aa-8747-c1e9debc3c3e/data", /vstorage/d74075df-bef4-466b-81ee-0254718999e7/data, ... После получения указанного списка данных: CSID и PATH сервисов CS находящихся в ошибке, приступаем к их удалению из кластера хранения

**Удаление сервиса CS**

```bash
vstorage -c mhdo rm-cs -l <CSID удаляемого сервиса, пример 1037>
umount -f <PATH удаляемого сервиса без системной папки сервиса"/data" , пример /vstorage/20ef2466-c0ee-49aa-8747-c1e9debc3c3e>
rm -rf <PATH удаляемого сервиса без системной папки сервиса"/data" , пример /vstorage/20ef2466-c0ee-49aa-8747-c1e9debc3c3e>
sed -i '/<PATH удаляемого сервиса, только ID тома. Пример 20ef2466-c0ee-49aa-8747-c1e9debc3c3e>/d' /etc/fstab
systemctl reset-failed vstorage-csd.<Имя кластера, пример skala-edz1>.<CSID удаляемого сервиса, пример 1037>.service
# получить полный список сервисов systemd в состоянии "failed" - "systemctl --failed"
```

**Проверка поддержки NVMe диска NS**

```bash
nvme id-ctrl /dev/nvme<номер устройства> | grep ^nn
# полученное значение должно быть больше или равно 4-рем
```

**Увеличиваем кол-во пространств имен для NVMe дисков**

```bash
/usr/libexec/vstorage/split_nvme_ns 4 4096
```

:::warning

Описание поведения скрипта увеличивающего кол-во пространств имен для NVMe дисков

В случае если скрипт "split\_nvme\_ns" будет запущен на ранее настроенном сервере с увеличенным количеством пространств имен. Ранее настроенные диски будут пропущены, с выводом в консоль сообщения "Skipping non-empty nvme\&lt;уникальный идентификатор диска\>"

:::
**Подготовка диска**

```bash
ndev=<имя добавляемого диска, пример /dev/nvme0n2>
parted -s ${ndev} mklabel gpt
parted -a optimal ${ndev} mkpart primary 0% 100%
echo 'y' | mkfs.ext4 ${ndev}p1
partID=$(blkid -o value -s UUID ${ndev}p1)
mkdir -p /vstorage/$partID
echo "UUID=${partID}    /vstorage/${partID}    ext4    defaults,noatime,lazytime,discard,nofail    1 0" >> /etc/fstab
mount -a
```

**Создание роли CS**

```bash
vstorage -c <Имя кластера, пример skala-edz1> make-cs -r /vstorage/$partID/data -T ssd -t <Слой хранения для этого диска(tiers)>
vstorage -c <Имя кластера, пример skala-edz1> list-services -C
```

Находим ID сервиса с статусом "inactive"(в качестве примера ID равен 1119) и запускаем процесс systemd

**Запуск процесса systemd для созданного CS**

```bash
systemctl enable --now vstorage-csd.<Имя кластера, пример skala-edz1>.1119.service
# Убеждаемся что сервис перешел в статус "active"
vstorage -c <Имя кластера, пример skala-edz1> list-services -C
```

#### Восстановление сервиса MDS после сбоя ввода вывода

:::warning

Признак наличия сервисов MDS на которых произошел сбой

В случае наличия информации в выводе команды "vstorage -c \&lt;Имя кластера, пример skala-edz1\> top"

MDS nodes: 4 of 5, epoch uptime: 1d 18h - количество сервисов может отличаться

:::
**Выявляем сервис MDS в котором произошел сбой**

```bash
vstorage -c <Имя кластера, пример skala-edz1> top
# переходим к просмотру сервисов CS, необходимо нажать кнопку "m"  и обнаружить сервис в статусе "unavail"
```

```
MDSID STATUS   %CTIME   COMMITS   %CPU    MEM   UPTIME HOST
M  14 avail      0.0%       1/s   0.8%   360m   2d  0h 10.1.151.66:2510
   20 avail      0.0%       0/s   0.2%   362m   1h 16m 10.1.151.67:2510
   21 avail      0.0%       0/s   0.1%   361m   4h 16m 10.1.151.68:2510 
   22 avail      0.0%       0/s   0.2%   364m   1h 16m 10.1.151.69:2510 
   25 unavail     N/A       N/A    N/A    N/A      N/A 10.1.151.65:2510

```

Из таблицы видно что вышел из строя 25 сервис метаданных(MDS), для его восстановления нам потребуется следующие данные из таблицы: столбец  "MDSID" и "HOST". Из столбца "HOST" определяем сервер на котором произошел сбой, в нашем случае "10.1.151.65" Подключаемся к серверу

**Список локальных сервисов MDS**

```bash
vstorage -c <Имя кластера, пример skala-edz1> list-services -M
```

У сервиса MDS имеющих значение поля "STATUS" - "inactive" фиксируем точку монтирования - столбец таблицы "PATH"

```
TYPE    ID      ENABLED                 STATUS                  DEVICE/VOLUME GROUP            DEVICE INFO                         PATH
MDS     25      enabled                 inactive                /dev/nvme0n2p1                 ScaleFlux CSDU5SPC38                     /vstorage/93dbb9fa-3613-4b94-9949-60d125d881a5/skala-edz1
```

В нашем случае это значения: "/vstorage/93dbb9fa-3613-4b94-9949-60d125d881a5/skala-edz1. После получения указанного списка данных: MDSID и PATH сервисов MDS находящихся в ошибке, приступаем к их удалению из кластера хранения

**Удаление сервиса MDS**

```bash
systemctl stop vstorage-mdsd.target
vstorage -c mhdo rm-mds <MDSID удаляемого сервиса, пример 25>
umount -f <PATH удаляемого сервиса без системной папки сервиса"/skala-edz1" , пример /vstorage/93dbb9fa-3613-4b94-9949-60d125d881a5>
rm -rf <PATH удаляемого сервиса без системной папки сервиса"/skala-edz1" , пример /vstorage/93dbb9fa-3613-4b94-9949-60d125d881a5>
sed -i '/<PATH удаляемого сервиса, только ID тома. Пример 93dbb9fa-3613-4b94-9949-60d125d881a5>/d' /etc/fstab
systemctl reset-failed vstorage-csd.<Имя кластера, пример skala-edz1>.<CSID удаляемого сервиса, пример 25>.service
# получить полный список сервисов systemd в состоянии "failed" - "systemctl --failed"
```

**Проверка поддержки NVMe диска NS**

```bash
nvme id-ctrl /dev/nvme<номер устройства> | grep ^nn
# полученное значение должно быть больше или равно 4-рем
```

**Увеличиваем кол-во пространств имен для NVMe дисков**

```bash
/usr/libexec/vstorage/split_nvme_ns 4 4096
```

**Подготовка диска**

```bash
ndev=<имя добавляемого диска, пример /dev/nvme0n2>
parted -s ${ndev} mklabel gpt
parted -a optimal ${ndev} mkpart primary 0% 100%
echo 'y' | mkfs.ext4 ${ndev}p1
partID=$(blkid -o value -s UUID ${ndev}p1)
mkdir -p /vstorage/$partID
echo "UUID=${partID}    /vstorage/${partID}    ext4    defaults,noatime,lazytime,discard,nofail    1 0" >> /etc/fstab
mount -a
```

**Создание роли MDS**

```bash
vstorage -c <Имя кластера, пример skala-edz1> make-mds -a <ip адрес сети кластера хранения> -r /vstorage/$partID/<Имя кластера, пример skala-edz1>
systemctl start vstorage-mdsd.target
vstorage -c <Имя кластера, пример skala-edz1> list-services -M
```

**Выявляем сервис MDS в котором произошел сбой**

```bash
vstorage -c <Имя кластера, пример skala-edz1> top
# переходим к просмотру сервисов CS, необходимо нажать кнопку "m"  и обнаружить сервис в статусе "unavail"
```

**Проверка статуса сервисов MDS**

```bash
vstorage -c <Имя кластера, пример skala-edz1> top
```

```
MDS nodes: 5 of 5, epoch uptime: 1d 19h
```
