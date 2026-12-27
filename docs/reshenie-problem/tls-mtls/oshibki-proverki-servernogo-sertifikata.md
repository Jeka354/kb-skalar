---
title: "Ошибки проверки серверного TLS-сертификата"
description: "Материал по машине МХД.О: ошибки проверки серверного tls-сертификата."
sidebar_position: 40
tags: [troubleshooting]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

|  |  |
| --- | --- |
| Задача | Диагностика и устранение ошибок, возникающих при проверке серверного TLS-сертификата тенанта МХД.О со стороны клиента |
| Авторы | - **Оригинал:** Михаил Дегтярев<br />- **Редактор:** Евгения Александрова |

:::warning

Рассматриваются две ситуации:

- сертификат удостоверяющего центра (далее – УЦ) отсутствует в доверенном хранилище клиента;
- сервер передает неполную цепочку сертификатов.

:::
## Сертификат удостоверяющего центра не установлен на стороне клиента

```java
SSL validation failed: certificate verify failed: unable to get local issuer certificate
```

#### Причина возникновения

Cертификат УЦ отсутствует в системном хранилище доверенных сертификатов ОС и/или не передан явно клиенту.

#### Воспроизведение сообщения об ошибке в выводе AWS CLI

```bash
aws s3 ls --endpoint-url https://ssltenant.skala.test
```

:::warning

```
SSL validation failed for https://ssltenant.skala.test/ 
[SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed: 
unable to get local issuer certificate (_ssl.c:1129)
```

:::
Если сертификат УЦ уже установлен в ОС и ошибка не воспроизводится в обычном режиме, для тестирования можно явно указать несуществующий или некорректный `bundle`

```bash
aws s3 ls --endpoint-url https://ssltenant.skala.test --ca-bundle /wrong-path/to/wrong-ca.crt
```

#### Решение

Cертификат УЦ добавляется в системное хранилище доверенных сертификатов ОС либо передаётся клиенту явно через параметр `--ca-bundle`

```bash
aws s3 ls --endpoint-url https://ssltenant.skala.test --ca-bundle /path/to/ca.crt
```

## Загружен только листовой сертификат без цепочки промежуточных сертификатов УЦ

:::warning

Примечание

Ошибка актуальна при наличии промежуточных сертификатов УЦ в PKI-инфраструктуре. Если корневой УЦ выдаёт сертификаты напрямую, без промежуточных звеньев, данная ситуация не возникает.

:::
#### Воспроизведение ошибки

При обращении к тенанту через AWS CLI возвращается ошибка валидации

```java
aws s3 ls --endpoint-url https://ssltenant.skala.test --ca-bundle ca.crt
```

:::warning

```
SSL validation failed for https://ssltenant.skala.test/
[SSL: CERTIFICATE_VERIFY_FAILED] certificate verify failed:
unable to verify the first certificate (_ssl.c:1129)
```

:::
#### Причина возникновения

В веб-панели управления Спектр S3 для тенанта загружен только листовой сертификат. Промежуточные сертификаты УЦ не включены в файл, поэтому сервер не передаёт полную цепочку доверия. Клиент не может построить путь валидации до корневого УЦ, даже если тот установлен в системе корректно.

#### Диагностика

```bash
openssl s_client -connect ssltenant.skala.test:443 -servername ssltenant.skala.test \
  < /dev/null 2>&1 | grep -E "Certificate chain|depth|verify"
```

<details>
<summary>Пояснение</summary>

:::warning

Поле `depth` указывает уровень сертификата в цепочке доверия:

- `depth=0` – листовой сертификат (сертификат сервера);
- `depth``=1` – сертификат промежуточного УЦ;
- `depth``=2` – сертификат корневого УЦ.

:::

</details>

**❌ Вывод при неполной цепочке**

```bash
Certificate chain
 0 s:CN=ssltenant.skala.test, O=Skala, OU=MHD.O
   i:CN=Intermediate CA, O=Skala, OU=MHD.O
depth=0 CN=ssltenant.skala.test									# в выводе присутствует только depth=0 – листовой сертификат
verify error:num=20:unable to get local issuer certificate
Verify return code: 20 (unable to get local issuer certificate)	# ошибка валидации, клиент не может найти издателя сертификата в доверенном хранилище из-за отсутствия сертификатов промежуточного УЦ
```

**✅ Вывод при полной цепочке (нормальное состояние)**

```bash
Certificate chain
 0 s:CN=ssltenant.skala.test, O=Skala, OU=MHD.O
   i:CN=Intermediate CA, O=Skala, OU=MHD.O
 1 s:CN=Intermediate CA, O=Skala, OU=MHD.O
   i:CN=skala.test, O=Skala, OU=MHD.O
depth=1 CN=Intermediate CA											# в выводе присутствует depth=0 – листовой сертификат
depth=0 CN=ssltenant.skala.test									# в выводе присутствует depth=1 – сертификат промежуточного УЦ
Verify return code: 0 (ok)											# подтверждение успешного построения пути доверия до корневого УЦ
```

#### Решение

Формируется bundle-файл, содержащий листовой и все сертификаты промежуточных УЦ, и загружается в тенант через веб-панель управления Спектр S3

```bash
cat server.crt intermediate.crt > bundle.pem						
openssl verify -CAfile ca.crt bundle.pem						    # проверка цепочки сертификатов перед загрузкой в сервис
```

:::tip

Критерий успешной проверки сертификата

После загрузки `bundle.pem` в поле **Сертификат** для нужного тенанта диагностическая команда возвращает все уровни цепочки (`depth=0`, `depth=1`), а `Verify return code` принимает значение `0 (ok)`.

:::
