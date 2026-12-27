---
title: "Диагностика дисковой подсистемы"
description: "Материал по машине МХД.О: диагностика дисковой подсистемы."
sidebar_position: 30
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->
<!-- TODO(review): границы разбиения — статья собрана из раздела §2 исходника «copy_ Базовая диагностика МХД.О.md»; проверить связность и заголовок -->

## Требования к конфигурации дисков

Конфигурация дисков в кластере МХД.О   
(Таблица 2)

| Роль | Назначение | Носитель | ФС | Опции fstab (ключевые) | Примечания |
| --- | --- | --- | --- | --- | --- |
| **CS** | Данные CS | HDD / SSD / NVMe | ext4 | Для **НDD** - defaults,noatime,lazytime,nofail  0 2 <br /> Для **SSD / NVMe** - defaults,noatime,lazytime,discard,nofail  0 2 | Cервис фрагментов. Для работы сервиса выделяется отдельный диск. Для ускорения работы медленных дисков допускается использование кэширования на запись |
| **Write-cache CS (журнал записи)** | Ускорение записи | SSD / NVMe | ext4 | defaults,noatime,lazytime,discard,nofail  0 2 | Диск используемый в качестве кэша на запись; Размер журнала рассчитывается по методике&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Кэш сервиса CS.md» -->; |
| **MDS** | Метаданные кластера | SSD / NVMe | ext4 | defaults,noatime,lazytime,discard,nofail  0 2 | Сервис метаданных. Кол-во сервисов на одном сервере - 1. Для работы сервиса выделяется отдельный диск (SSD/NVMe); В промышленной среде допускается только нечётное кол-во сервисов - 3, 5 в зависимости от размера кластер |
| **Монтирование кластера vStorage (FUSE)** | Доступ к объему |  | fuse.vstorage | defaults,noauto,rw,nosuid,nodev,\_netdev 0 0 |  |
| ****настройка multimount и м**онтирование кластера кластера хранения 6.7.1+** | Увеличение производительности доступа к хранилищу с каждого узла кластера |  | fuse.vstorage.\&lt;порядковый номер\> | defaults,rw,nosuid,noauto,nodev,mode=770,logfile=/var/log/vstorage/vstorage-mount.log-\&lt;порядковый номер\>.zst 0 0 | по умолчанию 16 шт. <br /><br />```<br />поддерживается начиная с версии КХ 6.7.1<br />``` |
| **Системный диск / Системные логи** | **ОС /** Логи | Системный RAID1 | ext4 |  | Рекомендации: `/var/log` = 80 ГБ + все свободное (−50 ГБ резерв); Подробнее&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Особенности использования сетевых карт B4Com в серверах Yadro Vegman R220 G2.md» --> |

обозначения параметров - *"man fstab"*

## Диагностика дисковой подсистемы

**Вывести список всех смонтированных файловых систем**

```bash
mount                      ### вывод всего списка 
mount | grep vstorage      ### фильрация списка по vstorage
```

При анализе вывода mount необходимо убедиться, что все смонтированные файловые системы соответствуют эталонной конфигурации.  
1. Список дисков из инст. карты совпадает с смонтированным(размет, тип fs, тип доступа)  
2. Точки/точка монтирования кластера хранения смонтированы

<details>
<summary>Пример вывода</summary>

```
[root@vstor03 ~]# mount | grep vstorage
/dev/sdc1 on /vstorage/2221c0e2-dbbc-4059-8206-a1e68cd06756 type ext4 (rw,noatime,lazytime,seclabel)
/dev/sdb1 on /vstorage/0ac2038e-b0b2-42f2-ad47-533b1b0e10e4 type ext4 (rw,noatime,lazytime,seclabel)
vstorage://mhd-603 on /mnt/vstorage type fuse.vstorage (rw,nosuid,nodev,noatime,nodiratime,user_id=0,group_id=0,default_permissions,allow_other,_netdev)
vstorage://mhd-603 on /mnt/vstorage.1 type fuse.vstorage (rw,nosuid,nodev,noatime,nodiratime,user_id=0,group_id=0,default_permissions,allow_other)
...
vstorage://mhd-603 on /mnt/vstorage.15 type fuse.vstorage (rw,nosuid,nodev,noatime,nodiratime,user_id=0,group_id=0,default_permissions,allow_other)
/dev/sdd1 on /vstorage/w-cache/02674d18-33c3-426f-9961-e21f975af100 type ext4 (rw,noatime,lazytime,seclabel,discard)
```

```
  
/dev/sdc1 - MDS  
/dev/sdb1 - CS  
/dev/sdd1 - кеш  
vstorage://mhd-603 on /mnt/vstorage - vstorage 
```

</details>

**Проверка конфигурации монтирования в /etc/fstab**

```bash
cat /etc/fstab
```

<details>
<summary>Пример вывода</summary>

```
cat /etc/fstab 
...
UUID=30228afe-6613-4418-836b-1492c657d830 /vstorage/30228afe-6613-4418-836b-1492c657d830 ext4 defaults,noatime,lazytime,nofail 0 2
UUID=9b24dcd6-894e-4be4-936e-d8416e2f9412 /vstorage/9b24dcd6-894e-4be4-936e-d8416e2f9412 ext4 defaults,noatime,lazytime,nofail 0 2
UUID=13e3ec58-29cf-4e53-9ce5-b0805c53bd86 /vstorage/13e3ec58-29cf-4e53-9ce5-b0805c53bd86 ext4 defaults,noatime,lazytime,nofail 0 2
UUID=02674d18-33c3-426f-9961-e21f975af100 /vstorage/w-cache/02674d18-33c3-426f-9961-e21f975af100    ext4    defaults,noatime,lazytime,discard,nofail    0 2
# Точка монтирования кластера
vstorage://mhd-603      /mnt/vstorage   fuse.vstorage   rw,nosuid,nodev,_netdev 0 0
vstorage://mhd-603 /mnt/vstorage.1 fuse.vstorage defaults,rw,nosuid,noauto,nodev,mode=770,logfile=/var/log/vstorage/vstorage-mount.log-1.zst 0 0
vstorage://mhd-603 /mnt/vstorage.2 fuse.vstorage defaults,rw,nosuid,noauto,nodev,mode=770,logfile=/var/log/vstorage/vstorage-mount.log-2.zst 0 0
...
vstorage://mhd-603 /mnt/vstorage.13 fuse.vstorage defaults,rw,nosuid,noauto,nodev,mode=770,logfile=/var/log/vstorage/vstorage-mount.log-13.zst 0 0
vstorage://mhd-603 /mnt/vstorage.14 fuse.vstorage defaults,rw,nosuid,noauto,nodev,mode=770,logfile=/var/log/vstorage/vstorage-mount.log-14.zst 0 0
vstorage://mhd-603 /mnt/vstorage.15 fuse.vstorage defaults,rw,nosuid,noauto,nodev,mode=770,logfile=/var/log/vstorage/vstorage-mount.log-15.zst 0 0
```

:::warning

```
vstorage://mhdo-90 /mnt/vstorage.1...16 - настройки Multi-Mount, поддерживается начиная с версии КХ 6.7.1
```

:::
CS-диски: наличие noatime,lazytime,nofail для HDD / (+discard для SSD)  
Write-cache: дополнительно discard для SSD/NVMe  
MDS-диски: отдельный SSD/NVMe с аналогичными опциями

</details>

### Диагностика дисков через мониторинг *(vstorage top)*

Подробнее в пункте 3.6 данной статьи&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Базовая диагностика МХД.О.md» -->

### Вывод/ввод диска в режим обслуживания

Подробнее в пункте 3.5 данной статьи&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Базовая диагностика МХД.О.md» -->

:::tip

Подробнее про операции над дисками (для случаев, когда необходимо обновить конфигурацию диска или ввести/вывести в/из режим обслуживания)

К примеру, если нужно изменить сетевой интерфейс CS диска

&lt;!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID 124419730) -->

:::
###  Закончилось место на диске

:::danger

Когда в кластере хранения остается критически мало свободного места, необходимо незамедлительно увеличить его емкость - либо добавив новые серверы для обработки фрагментов данных, либо удалив часть хранимой информации.  
При достижении уровня заполнения в 95% распределение новых фрагментов данных становится невозможным. Это приводит к остановке операций ввода-вывода для пользователей, что фактически парализует работу кластера хранения

:::
Решения:  
1. Удалите все ненужные данные, чтобы освободить место на диске;  
2. Добавьте дополнительные серверы обработки фрагментов на неиспользуемые диски (cм. статью операции над диском &lt;!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID 124419730) -->)

Если вышеперечисленные решения невозможны, вы можете использовать один из следующих *временных* обходных путей:  
Снизьте коэффициент избыточности для некоторых наименее важных пользовательских данных (&lt;!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID 124419634) -->). Не забудьте отменить изменения после этого.  
Уменьшите резерв выделенных ресурсов. Например, для кластера stor1:

:::danger

Важно

**изменять (уменьшать) данную конфигурацию только в случае, если в кластере закончилось место (кластер не доступен для записи/чтения) и нужно срочно освободить место, для запуска операции удаления ненужных данных;**после того как кластер/место приведены в норму -  **вернуть параметр обратно**

:::
```bash
vstorage -c stor1 set-config mds.alloc.fill_margin=2
```

Здесь mds.alloc.fill\_margin указывается процент зарезервированного дискового пространства для нужд CS (значение по умолчанию — 5).

#### **Резервированные блоки ext\* (tune2fs)**

**Еще один вариант экстренно освободить место**

**⚠️** Важно: применимо только если файловая система на разделе CS - ext2/ext3/ext4.  
Если CS-раздел использует другую ФС - данный способ не подходит.

Иногда на ext\* по умолчанию часть места зарезервирована (reserved blocks). Это может выглядеть как ситуация, когда «место закончилось», хотя небольшой процент пространства ещё “спрятан” в резерве. В экстренных случаях можно временно уменьшить/обнулить этот резерв, чтобы быстро получить дополнительное место.

**Проверка наличия резерва:**

```bash
tune2fs -l /dev/<раздел_CS> | grep 'Reserved block count'
```

Если значение Reserved block count не равно 0, можно временно убрать резерв:

**Уменьшить резерв до 0%:**

```bash
tune2fs -m 0 /dev/<раздел_CS>
```

После появления необходимого свободного места - выполните плановые действия: очистка ненужных данных / процедуры освобождения места ([compacting](https://kb.cyberprotect.ru/articles/object-storage-compacting))

### Утилиты диагностики дисковой подсистемы

**\[ lsblk \] - вывод информации о блочных устройствах (дисках) с ФС**

```bash
lsblk -f
```

Проверить структуру дисков, файловые системы и точки монтирования,

<details>
<summary>Пример вывода</summary>

```
NAME         FSTYPE FSVER LABEL UUID                                 FSAVAIL FSUSE% MOUNTPOINTS
sda                                                                                 
├─sda1       vfat   FAT32       39A5-F1FB                             591.3M     1% /boot/efi
├─sda2       ext4   1.0         a6b57f22-0eff-46e5-b4d6-c9742b9f8b3e    755M    16% /boot
├─sda3       ext4   1.0         a8c7d3d0-e9fc-4ca4-b44c-6703e7f6e0e0   30.7G    16% /
├─sda4       ext4   1.0         a1d2cc67-56b2-4825-a989-daea967a3de9   27.4G     2% /var
├─sda5       ext4   1.0         d9183109-ec19-4bec-bb43-11be43ef9b24   18.5G     0% /home
├─sda6       ext4   1.0         77558956-83ab-45fb-9b78-508591b54c0d   16.4G    11% /var/log/audit
├─sda7       ext4   1.0         7513a3ed-5871-4c3f-bd0d-fbce78c0ec55    4.6G     0% /tmp
├─sda8       ext4   1.0         4d62e287-f4f9-4b8a-8c2b-98d069644532    4.6G     0% /tmp/var
├─sda9       swap   1           45704357-d0bc-43e6-b104-7353ddccf130                [SWAP]
├─sda10      ext4   1.0         2190c32b-0017-4f31-b693-99747d8051b9    3.6G     0% /var/log/kaspersky
└─sda11      ext4   1.0         31205c89-9ea5-42b2-a137-259efa8bbd54  207.5G    16% /var/log
nvme0n1                                                                             
└─nvme0n1p1  ext4   1.0         096dc34b-d3ef-48c3-b179-6a34fcea671d  820.7G     0% /vstorage/096dc34b-d3ef-48c3-b179-6a34fcea671d
nvme1n1                                                                             
└─nvme1n1p1  ext4   1.0         7eefa9e1-0033-4eff-bfb0-9ab0608a2feb  789.1G     4% /vstorage/7eefa9e1-0033-4eff-bfb0-9ab0608a2feb
nvme2n1                                                                             
└─nvme2n1p1  ext4   1.0         0cbe3795-c2dd-45d9-b96a-9aae858e1f21  797.1G     3% /vstorage/0cbe3795-c2dd-45d9-b96a-9aae858e1f21
nvme4n1                                                                             
└─nvme4n1p1  ext4   1.0         05b36793-bf41-42a0-b94f-516f1ff94cb3  791.1G     3% /vstorage/05b36793-bf41-42a0-b94f-516f1ff94cb
```

```
  

```

Обратить внимание:

FSTYPE - тип файловой системы (если пусто — раздел не отформатирован)  
MOUNTPOINTЫ - точки монтирования (пусто = раздел не смонтирован)  
UUID - идентификаторы разделов  
SIZE - соответствие ожидаемым размерам

</details>

**\[ df \] Анализ использования дискового пространства**

```bash
df -hPT
```

<details>
<summary>Пример вывода</summary>

```
Filesystem          Type           Size  Used Avail Use% Mounted on
devtmpfs            devtmpfs       4.0M  4.0K  4.0M   1% /dev
tmpfs               tmpfs          252G     0  252G   0% /dev/shm
tmpfs               tmpfs          101G  5.3M  101G   1% /run
/dev/sda3           ext4            40G  6.4G   31G  18% /
/dev/nvme4n4p1      ext4           866G   29G  793G   4% /vstorage/006d13a9-16f5-41df-9ae1-30b8526daa82
/dev/nvme4n1p1      ext4           866G   31G  792G   4% /vstorage/05b36793-bf41-42a0-b94f-516f1ff94cb3
/dev/nvme2n1p1      ext4           866G   25G  798G   3% /vstorage/0cbe3795-c2dd-45d9-b96a-9aae858e1f21
...
/dev/nvme11n3p1     ext4           866G   28G  794G   4% /vstorage/effa8f42-e7c0-4b42-873c-5c1d668c4d6a
/dev/nvme1n4p1      ext4           866G   33G  789G   4% /vstorage/f4be80e2-3cb4-4c82-b7e2-0d1a2dff1e80
/dev/nvme5n2p1      ext4           866G   28G  794G   4% /vstorage/f9efae1e-42f9-4ca8-9ccb-5d394958c5d9
/dev/sda2           ext4           974M  152M  755M  17% /boot
/dev/sda1           vfat           599M  7.6M  592M   2% /boot/efi
/dev/sda5           ext4            20G   76K   19G   1% /home
/dev/sda7           ext4           4.9G   68K  4.6G   1% /tmp
/dev/sda8           ext4           4.9G   24K  4.6G   1% /tmp/var
/dev/sda4           ext4            30G  490M   28G   2% /var
/dev/sda11          ext4           262G  187G   62G  76% /var/log
/dev/sda6           ext4            20G  2.2G   17G  12% /var/log/audit
/dev/sda10          ext4           3.9G   24K  3.7G   1% /var/log/kaspersky
vstorage://nvmemhdo fuse.vstorage  251T   11T  241T   5% /mnt/vstorage
tmpfs               tmpfs           51G     0   51G   0% /run/user/0
```

```
  

```

```
Обратить внимание на использованное пространство дисков (Avail/Use%); Особенно в каталоге /var/log/  
Пример команды вывода 10 (топ) "больших" логов в каталоге /var/log: 
```

```
du -h /var/log | sort -rh | head -10
```

</details>

**\[ iostat \] - загрузка и задержки, для анализа системных дисков**

```bash
iostat -x -m 1 5 # Пример расширенной команды - 5 срезов по 1 c
```

<details>
<summary>ключевые поля</summary>

При анализе вывода iostat ключевыми индикаторами проблем являются:

- **Задержки (`await`/`r_await`/`w_await`)**
- **Длина очереди (`aqu-sz`)**
- **Утилизация диска (`%util`)**

**На что обратить внимание:**  
Если наблюдается **одновременный рост задержек и длины очереди при высокой утилизации (близкой к 100%)**, это явный признак того, что диск не справляется с нагрузкой.

```
rkB/s,wkB/s — пропускная способность;
await / r_await / w_await — средняя задержка I/O (мс);
aqu-sz — средняя длина очереди;
%util — занятость диска.
```

```
 
```

<details>
<summary>Пример вывода</summary>

&lt;!-- TODO(review): изображение 189210480.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

```
  

```

```
  

```

</details>

</details>

**\[ dmesg \] ошибки ядра/контроллера/драйверов/ФС**

```bash
dmesg -T -l err,crit,alert,emerg
```

Команда выводит **критические ошибки ядра** с отметками времени;

**проверить SMART (Состояние диска)**

```bash
smartctl -H /dev/sdX        # итог: PASSED/FAILED
smartctl -a /dev/sdX        # подробности (в том числе температура)

smartctl -t long /dev/sdX   # полная проверка всего диска
smartctl -t short /dev/sdX   # быстрая проверка (~2 минуты)
```

<details>
<summary>Пример вывода</summary>

```
smartctl -H /dev/sda
=== START OF READ SMART DATA SECTION ===
SMART Health Status: OK

smartctl -H /dev/nvme1
=== START OF SMART DATA SECTION ===
SMART overall-health self-assessment test result: PASSED
```

```
  

```

```
  

```

</details>

## Проверка состояния дисковой подсистемы в Визионе

В UI СпектрS3 перейдите на вкладку "Мониторинг" →  откроется панель мониторинга →  Dashboards →  Выберите "ПАК - Состав" → в открывшемся окне перейдите на интересующий вас сервер;  
Откроется дашборд с общим состоянием сервера;  
В списке дашбородов выбрать группу **Storage Disk**

<details>
<summary>Пример</summary>

&lt;!-- TODO(review): изображение 189210487.png не входило в экспорт Confluence — вставить в static/img после доэкспорта -->

</details>
