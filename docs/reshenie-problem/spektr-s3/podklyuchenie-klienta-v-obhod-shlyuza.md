---
title: "Подключение клиента s3 к тенанту в обход Шлюза S3"
description: "Материал по машине МХД.О: подключение клиента s3 к тенанту в обход шлюза s3."
sidebar_position: 10
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

:::danger

Назначение решения в этой статье

Описание ниже решение предназначено для временного восстановления работоспособности сервиса, на время устранения дефекта в продукте "Шлюз S3"

:::

:::warning

Необходимые данные для выполнения настройки

Для выполнения настройки нужны следующие данные

1. FQDN тенанта, он-же точка подключения(end\_point) для клиента s3. **В примере "zfx1.skala-r.loc" - требуется заменить на ваш FQDN**
2. Доступ по ssh, или терминалу серверов с ролью "Балансировщик"

Указанные ниже действия необходимо последовательно выполнить на каждом сервере с ролью "Балансировщик"

:::
**Данные для доступа к СУБД**

```bash
cat /opt/skala-r/s3gateway/s3gateway.config.json | grep db_connection
```

:::tip

Расшифровка полученных данных

В результате выполнения команды, будет отображена строка подключения

"db\_connection": "postgres://s3gwuser:FhxTOt5@\*Q@127.0.0.1:5432/s3gw?target\_session\_attrs=read-write&amp;sslmode=disable",

s3gwuser - пользователь для подключения к СУБД(ключ в команде ниже -U)

127.0.0.1 - адрес на котором работает СУБД(ключ в команде ниже -h)

s3gw - имя СУБД(ключ в команде ниже -d)

FhxTOt5 - пароль для подключения к СУБД, будет запрошен при выполнении команд ниже

:::
**Выгружаем TLS сертификат для тенанта**

```bash
export FQDN=zfx1.skala-r.loc
mkdir /etc/haproxy/ssl
psql -c "select certificate from tenants where fqdn='${FQDN}';" -W -U s3gwuser -h 127.0.0.1 -d s3gw -t -P format=unaligned >> /etc/haproxy/ssl/${FQDN}.pem
psql -c "select key from tenants where fqdn='${FQDN}';" -W -U s3gwuser -h 127.0.0.1 -d s3gw -t -P format=unaligned >> /etc/haproxy/ssl/${FQDN}.pem
```

:::warning

Проверка занятости порта

В инструкции используется порт 4444/tcp для организации подключения. Перед началом работ по настройке haproxy, необходимо проверить что выбранный порт не задействован.

Команда "ss -an |grep 4444| grep LISTEN | wc -l" должна вернуть "0"

:::
**Подготовка конфигурационного файла haproxy**

```bash
cp -a /etc/haproxy/conf.d/http.cfg /etc/haproxy/conf.d/http-a.backup.cfg
sed -i "s/bind.*$/bind :4444 ssl crt \/etc\/haproxy\/ssl\/${FQDN}.pem/" /etc/haproxy/conf.d/http-a.backup.cfg
sed -i "s/frontend.*$/frontend https-a.backup/" /etc/haproxy/conf.d/http-a.backup.cfg
sed -i "s/default_backend.*$/default_backend s3-a.backup/" /etc/haproxy/conf.d/http-a.backup.cfg
sed -i "s/^backend.*$/backend s3-a.backup/" /etc/haproxy/conf.d/http-a.backup.cfg
cat /etc/haproxy/conf.d/http-a.backup.cfg
```

```
frontend https-a.backup
    bind :4444 ssl crt /etc/haproxy/ssl/zfx1.skala-r.loc.pem
    option http-server-close
    default_backend s3-a.backup

backend s3-a.backup
    balance static-rr
        server <настройки backend серверов>
        <список серверов>
```

Проверяем что полученный файл совпадает с приведенным шаблоном

**Проверяем конфигурацию haproxy**

```bash
haproxy -c -f /etc/haproxy/conf.d/http-a.backup.cfg -f /etc/haproxy/haproxy.cfg
```

:::danger

Вывод не должен содержать сообщений об ошибках в конфигурации, в случае успешной проверки - применяем конфигурацию

:::
**Применение настроек haproxy и проверяем доступность s3**

```bash
systemctl reload haproxy.service
curl https://${FQDN}:4444
```

```
<?xml version="1.0" encoding="UTF-8"?><Error><Code>AccessDenied</Code><Message></Message></Error>
```
