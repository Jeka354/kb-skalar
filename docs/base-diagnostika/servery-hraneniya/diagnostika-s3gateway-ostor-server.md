---
title: "Диагностика s3gateway-ostor-server"
description: "Материал по машине МХД.О: диагностика s3gateway-ostor-server."
sidebar_position: 30
tags: [how-to]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

|         |                                                                                                   |
|:--------|:--------------------------------------------------------------------------------------------------|
| Задача: | Корректно и полно собрать базовую диагностическую информацию                                      |
| Авторы: | **Оригинал:** Айдар Садтаров ▫ **Рецензент:** Василий Фадеев ▫ **Редактор:** Евгения Александрова |

**☰ СОДЕРЖАНИЕ:**

- [1. Назначение](#id-диагностикаs3gatewayostorserver-назначение)
- [2. Симптомы, указывающие на уровень s3gateway-ostor-server](#id-диагностикаs3gatewayostorserver-симптомыуказывающиенауровеньs3gateway-ostor-server)
- [3. Критерии штатного состояния](#id-диагностикаs3gatewayostorserver-критерииштатногосостояния)
- [4. Модель здоровья s3gateway-ostor-server](#id-диагностикаs3gatewayostorserver-модельздоровьяs3gateway-ostor-server)
- [5. Порядок диагностики (дерево решений)](#id-диагностикаs3gatewayostorserver-порядокдиагностикидереворешений)
- [6. Как собрать диагностическую информацию](#id-диагностикаs3gatewayostorserver-каксобратьдиагностическуюинформацию)
  - [6.1. Конфигурация (unit и общий config)](#id-диагностикаs3gatewayostorserver-конфигурацияunitиобщийconfig)
  - [6.2. Состояние s3gateway-ostor-server](#id-диагностикаs3gatewayostorserver-состояниеs3gateway-ostor-server)
  - [6.3. Прослушиваемый порт](#id-диагностикаs3gatewayostorserver-прослушиваемыйпорт)
  - [6.4. События службы (journalctl)](#id-диагностикаs3gatewayostorserver-событияслужбыjournalctl)
- [7. Результат](#id-диагностикаs3gatewayostorserver-результат)

## Назначение

**s3gateway-ostor-server** – компонент ПО Спектр S3, предназначенный для управления серверами и кластерами хранения, а также получения технической информации, необходимой пользовательским интерфейсам `s3gateway-control-server` и `s3gateway-proxy-server`.

- Компонент устанавливается на серверах хранения и обеспечивает взаимодействие управляющего сервиса `s3gateway-control-server` с кластером хранения.
- Для каждого сервера хранения `s3gateway-ostor-server` обеспечивает выполнение операций управления и получение информации о его состоянии.
- Если сервис остановлен, сервер невозможно полноценно конфигурировать через Спектр S3. В интерфейсе Спектр S3 такой сервер отображается с тегом *Неисправно*.
- В цепочке управления компонент занимает промежуточное положение: **`s3gateway-control-server → s3gateway-ostor-server → сервер / кластер хранения`**
- Поэтому неисправность `s3gateway-ostor-server` может проявляться как невозможность управлять конкретным сервером хранения через Спектр S3 или получать о нем актуальную техническую информацию.

## Симптомы, указывающие на уровень `s3gateway-ostor-server`

❌ При отказе или сбое `s3gateway-ostor-server`:

- В UI Спектра S3 узел хранения отображается с тегом *Неисправно*.
- Невозможно выполнить операции конфигурации узла хранения через control-server.
- Служба s3gateway-ostor-server в статусе `failed`, `inactive (dead)` или отсутствует в `running.`
- Порт `5002` (gRPC) не слушается процессом s3ostor-server.
- В `journalctl -xeu s3gateway-ostor-server` присутствуют ошибки запуска, падения или повторяющиеся сбои.
- Кластер в целом может продолжать обслуживать S3-трафик, но управление конкретным узлом нарушено.

## Критерии штатного состояния

`✅ s3gateway-ostor-server` считается работоспособным, если выполняются все условия:

- Служба в состоянии `active (running)`, автозагрузка `enabled`.
- Основной процесс – `s3ostor-server` (`Main PID` соответствует `/usr/bin/s3ostor-server`).
- Порт `5002` (gRPC) прослушивается процессом `s3ostor-server`.
- В `journalctl -xeu s3gateway-ostor-server` нет критических ошибок и циклических падений в актуальном периоде.
- Потребление `CPU` и `Memory` не выходит за разумные пределы без объяснимой нагрузки.

## Модель здоровья `s3gateway-ostor-server`

Работоспособность оценивается по измерениям с бинарным (да/нет) ответом:

| № | Измерение | Штатно (да) ✅ | Отклонение (нет) ❌ |
| --- | --- | --- | --- |
| 1 | **Конфигурация unit** | Unit-файл есть, `ExecStart = s3ostor-server` | Unit отсутствует / неверный `ExecStart` |
| 2 | **Доступность службы** | `active (running), enabled` | `failed, inactive (dead), disabled` |
| 3 | **Процесс** | `Main PID = s3ostor-server` | Процесс отсутствует или другой |
| 4 | **Порт gRPC** | `5002` слушается `s3ostor-server` | Порт не слушается / другой процесс |
| 5 | **Стабильность** | Длительный `uptime,` без частых рестартов | Недавние или повторяющиеся рестарты |
| 6 | **Ошибки journalctl** | Нет критических ошибок / падений | Ошибки запуска, `crash,` `repeating failures` |
| 7 | **Ресурсы (CPU/RAM)** | Нет аномального потребления | Аномальный рост / приближение к лимиту |

## Порядок диагностики (дерево решений)

Проходите шаги сверху вниз. При ответе "нет" выполняйте указанное действие и не переходите дальше, пока отклонение не устранено или не зафиксировано.

```bash
s3gateway-ostor-server
├── ⑴ Unit-файл и ExecStart корректны?
│   ├── Нет → восстановление unit / проверка пакета
│   └── Да
├── ⑵ Служба работает? (systemctl status)
│   ├── Нет → анализ запуска и journalctl -xeu s3gateway-ostor-server
│   └── Да
├── ⑶ Автозагрузка включена? (enabled)
│   ├── Нет → systemctl enable s3gateway-ostor-server
│   └── Да
├── ⑷ Порт 5002 слушается? (ss)
│   ├── Нет → проверка процесса, firewall, конфликтов порта
│   └── Да
├── ⑸ Служба работает стабильно? (uptime, рестарты)
│   ├── Нет → анализ рестартов по journalctl
│   └── Да
├── ⑹ Есть критические ошибки в journalctl?
│   ├── Да → анализ событий и корреляция по времени
│   └── Нет
├── ⑺ Есть аномальное потребление CPU/RAM?
│   ├── Да → анализ нагрузки и лимитов
│   └── Нет
└── ⑻ Если проблема сохраняется: переходите на следующий уровень диагностики → control-server / кластер хранения
```

## Как собрать диагностическую информацию

### Конфигурация (unit и общий config)

Проверьте наличие исполняемого файла `s3ostor-server` в системе:

```bash
which s3ostor-server
```

✅ **Критерий:** команда возвращает полный путь к исполняемому файлу, например: /usr/bin/s3ostor-server.

⚠️ **Внимание!** Если команда не возвращает путь, исполняемый файл отсутствует в системе. В этом случае, как и при отсутствии соответствующего сервиса, вероятно, требуется переустановить пакет.

### Состояние `s3gateway-ostor-server`

На узле хранения выполните:

```bash
systemctl status s3gateway-ostor-server.service
```

**Вывод**

```bash
s3gateway-ostor-server.service - S3OstorServerUnit
     Loaded: loaded (/etc/systemd/system/s3gateway-ostor-server.service; enabled; vendor preset: disabled)
     Active: active (running) since Thu 2024-07-11 04:19:43 MSK; 1 weeks 4 days ago
   Main PID: 3694 (s3ostor-server)
      Tasks: 92 (limit: 629145)
     Memory: 759.2M
        CPU: 5h 38min 4.846s
     CGroup: /system.slice/s3gateway-ostor-server.service
             └─3694 /usr/bin/s3ostor-server

Jul 22 08:53:54 pplss-s3ru-edz-01-01.delta.sbrf.ru shaman[2015852]: time="2024-07-22T08:53:54.066355848+03:00" level=info msg="Connected to master MDS 5@10.1.151.69:2511, id=3578633" component=vstorage instance_id=bcef60
Jul 22 08:53:54 pplss-s3ru-edz-01-01.delta.sbrf.ru shaman[2015852]: time="2024-07-22T08:53:54.089118453+03:00" level=info msg="exited with code 0"
Jul 22 08:54:24 pplss-s3ru-edz-01-01.delta.sbrf.ru shaman[2015892]: time="2024-07-22T08:54:24.075194102+03:00" level=info msg="started with args [stat]"
Jul 22 08:54:27 pplss-s3ru-edz-01-01.delta.sbrf.ru shaman[2015918]: time="2024-07-22T08:54:27.255252289+03:00" level=info msg="[auth_simple] set cluster name to skala-edz1" component=vstorage instance_id=bcef60
Jul 22 08:54:27 pplss-s3ru-edz-01-01.delta.sbrf.ru shaman[2015918]: time="2024-07-22T08:54:27.25866365+03:00" level=info msg="Connected to master MDS 5@10.1.151.69:2511, id=3578642" component=vstorage instance_id=bcef60
Jul 22 08:54:27 pplss-s3ru-edz-01-01.delta.sbrf.ru shaman[2015918]: time="2024-07-22T08:54:27.281488649+03:00" level=info msg="exited with code 0"
```

✅ **Критерий:**

| Параметр                 | Ожидание                                       |
|:-------------------------|:-----------------------------------------------|
| **Active**               | `active (running)` – сервис запущен и работает |
| **Loaded**               | `enabled` – автозагрузка включена              |
| **Main PID**             | процесс `s3ostor-server`                       |
| **Tasks / Memory / CPU** | значения без аномальных всплесков              |

**⚠️ Внимание!** Статус `failed` указывает на неработоспособность сервиса и требует дополнительного анализа (`journalctl`).

### Прослушиваемый порт

`s3gateway-ostor-server` принимает gRPC-соединения по порту `5002.`

```bash
ss -tnlpu | grep s3ostor-server
```

Альтернатива:

```bash
ss -tnlpu | grep 5002
```

✅ **Критерий:**

- порт 5002 слушается процессом `s3ostor-server`;
- адрес прослушивания соответствует проектной конфигурации.

### События службы (`journalctl`)

Для `s3gateway-ostor-server` отдельный файл логов отсутствует. События сервиса фиксируются в системном журнале.

Для просмотра событий выполните:

```bash
journalctl -xeu s3gateway-ostor-server
```

Для ограничения периода:

```bash
journalctl -xeu s3gateway-ostor-server --since "2 hours ago" --no-pager
```

**🔎 Обратите внимание на:**

- сообщения об ошибках сервиса;
- события, совпадающие по времени с возникновением проблемы;
- повторяющиеся сообщения об ошибках или сбоях;
- сообщения о запуске и остановке сервиса.

## Результат

📝 Если проблема не локализована на уровне `s3gateway-ostor-server`, передайте на следующий уровень поддержки следующие артефакты:

- вывод `systemctl status s3gateway-ostor-server.service`;
- вывод `systemctl status s3gateway-ostor-server.service`;
- события `s3gateway-ostor-server` из `journalctl -xeu s3gateway-ostor-server`;
- вывод `ss -tnlpu | grep 5002` (или `s3ostor-server`);
- описание симптомов в UI Спектра S3 и время их появления.
