---
title: "Скрипт очистки избыточной конфигурации lifecycle"
description: "Материал по машине МХД.О: скрипт очистки избыточной конфигурации lifecycle."
sidebar_position: 60
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

Скачать python скрипт: lifecycle_cleanup.py <!-- TODO(review): в исходнике ссылка на вложение Confluence «189209914.py», не входившее в экспорт -->

:::warning

Репозиторий

**[https://gitlab.skala-r.ru/sp1tty/lifecycle_cleanup](https://gitlab.skala-r.ru/sp1tty/lifecycle_cleanup)**

## Описание

Скрипт выполняет следующие задачи:

- отключает системного пользователя *`lifecycle`* во всех **активных** OBJ-тенантах;
- удаляет параметры  '*`URL=`, `ACCESS_KEY_ID=`, `SECRET_ACCESS_KEY='` из конфигурационного файла* '*`/mnt/vstorage/vols/ostor/<VOL_ID>/control/lifecycle'`*

### Требования:

- `наличие интерпретатора` ***`Python`*** версии 3.7 и выше
- Исправный узел хранения
- права *root*

## Диагностика потребности применения скрипта

Признаки, необходимости применения скрипта:

- В тенантах пользователь  *lifecycle* не отключен;
- В конфигрурационных файлах  *'.../control/lifecycle'* есть лишние ключи: *URL=, ACCESS\_KEY\_ID=, SECRET\_ACCESS\_KEY=;*
- *Версия "Шлюза s3"  1.0.7 и выше*
- *Версия "Кибер Хранилище" 6.5 и выше*

Команды проверки:

Подключиться к любому исправному узлу кластера хранения по *`ssh`* с *`root`* правами.  
Выполнить команду

**Проверка необходимости применения скрипта**

```nginx
(NEED=0
  while IFS= read -r L; do
    [[ "$L" == *OBJ* ]] || continue
    grep -qiE '(status=|state=)?removing' <<<"$L" && continue
    V=$(awk '{print $1}' <<<"$L")
    O=$(ostor-s3-admin query-user-info -V "$V" -e lifecycle 2>&1 || true)
    echo "$O" | grep -q 'Flags.*disabled' || echo "$O" | grep -qi 'not found' || NEED=1
    F="$VOL_ROOT/$V/control/lifecycle"
    [ -f "$F" ] && grep -qE '^(URL=|ACCESS_KEY_ID=|SECRET_ACCESS_KEY=)' "$F" && NEED=1
  done < <(ostor-ctl get-config -V)
  if [ "$NEED" -eq 1 ]; then
    echo "[WARN] - Необходимо запустить скрипт очистки (lifecycle_cleanup.py)"; exit 1
  else
    echo "[OK] - Конфигурация правильная, запуск скрипта не требуется"; exit 0
  fi
); rc=$?

```

**Если применение скрипта необходимо**, будет выведено соответствующее сообщение 

**пример вывода необходимости запуска скрипта очистки**

```nginx
[WARN] - Необходимо запустить скрипт очистки (lifecycle_cleanup.py)
```

**Если конфигурация в порядке и применение скрипта не требуется,** будет выведено соответствующее сообщение

**пример вывода, если запуск скрипта очистки не требуется**

```nginx
[OK] - Конфигурация правильная, запуск скрипта не требуется
```

## Инструкция по применению скрипта

- Подключиться к любому исправному узлу кластера хранения по *`ssh`* с *`root`* правами.
- Скопировать скрипт в папку *`/root`.*
- Перейти в папку root  '*`cd /root'`* и запустить скрипт   

  ```nginx
  python3 lifecycle_cleanup.py
  ```

Скрипт:

- проверит Python-версию и наличие ostor-ctl/ostor-s3-admin;
- отключит пользователя lifecycle в активных OBJ-тенантах (если ещё не disabled);
- удалит лишние ключи из control/lifecycle в активных тенантах.
- актуализирует конфигурацию для версии 6.5 и выше

### Критерии успеха применения скрипта

Выполните проверку из раздела *"Диагностика потребности применения скрипта"*

В случае, **если конфигурация в порядке**, будет выведено соответствующее сообщение

**пример вывода**

```nginx
[OK] - Конфигурация правильная, запуск скрипта не требуется
```

<details>
<summary>Дополнительно, при запуске скрипта выведится лог, по которому можно отследить успех/неуспех выполнения.</summary>

**пример успешного выполнения**

```nginx
  [OK] Python 3.8.20 — version ok (>= 3.7). # Проверка версии Python 

== start # Начало выполнения 

[0100000000000002] # id тенанта
  tenant status "removing" — skip # тенант в статусе "removing" - пропуск

[0100000000000003]
  not disabled — try disable  # в тенанте есть не отключенный пользователь lifecycle 
  disable-user: OK # отключение пользователя lifecycle прошло успешно

[0100000000000004]
  already disabled — skip # в тенанте пользователь lifecycle уже отключен - пропуск

== remove URL/ACCESS_KEY_ID/SECRET_ACCESS_KEY from lifecycle files # удаление избытончных данных из конфигов 
  cleaned: /mnt/vstorage/vols/ostor/0100000000000003/control/lifecycle  # конфиг который был отредактирован (очищен) 
== cleaned files: 1 # количество отредактированных файлов (конфигов)
== done  # скрипт завершил работу 
```

</details>

### Возможные ошибки и их решение

- Ошибка версии Python  

  **ошибка версии python**

  ```nginx
  [FATAL] Need Python >= 3.7 (now 3.6.9).
  Run the script with the correct interpreter or update Python
  Available (compatible) versions:
    - python3.7 (3.7.5) -> /usr/bin/python3.7
  ```

    
  Решение: Обновить интерпретатор Python или запустить подходящим интерпретатором.
- Ошибка недоступности *ostor-ctl, ostor-s3-admin*  

  **Не найдены ostor-ctl/ostor-s3-admin**

  ```nginx
  [FATAL] Not found: ostor-ctl, ostor-s3-admin
  ```

    
  Решение: Удостовериться, что скрипт выполняются на исправном узле хранения. Проверить наличие утилит:  
  *`which ostor-ctl ostor-s3-admin`*
