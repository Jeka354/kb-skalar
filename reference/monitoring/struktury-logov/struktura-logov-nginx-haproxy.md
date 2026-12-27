---
title: "Структура лог-файлов nginx и haproxy"
description: "Материал по машине МХД.О: структура лог-файлов nginx и haproxy."
sidebar_position: 20
tags: [reference]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

:::warning

Особенности отображения информации

В случае отсутствия заголовка или параметра указанного в конфигурации логирования, для конкретного запроса - значение будет заменено символом "-". Такое поведение нормально.

:::
## Структура лог файла nginx на сервере хранения

Структура имеет следующий вид

```
'$time_iso8601 $http_x_forwarded_for -> $remote_addr -> $upstream_addr "$request" STcode=$status $body_bytes_sent $request_length '
'($request_time = $upstream_connect_time + $upstream_header_time) $upstream_http_x_amz_req_time_micros $upstream_http_x_amz_request_id $upstream_http_ETag '
'"$http_user_agent" "$http_x_amz_content_sha256" "$http_authorization" '
'$upstream_http_x_amz_err_code "$upstream_http_x_amz_err_message"';
```

Описание параметров которые попадают в лог файл

- $time\_iso8601 - локальное время в формате по стандарту ISO 8601
- $http\_x\_forwarded\_for - адрес клиента переданный в заголовке http "x-forwarded-for", для обходных подключение необходимо включать настройку haproxy backend "option forwardfor"
- $remote\_addr - адрес сервера с ролью Балансировщик
- $upstream\_addr - адрес сервиса s3gw к которому поступил запрос
- $request - текст запроса
- $status - статус код обработки запроса
- $body\_bytes\_sent - число байт, переданное клиенту, без учёта заголовка ответа
- $request\_length - длина запроса (включая строку запроса, заголовок и тело запроса)
- $request\_time - время обработки запроса в секундах с точностью до миллисекунд. Время, прошедшее с момента чтения первых байт от клиента
- $upstream\_connect\_time - время затраченное на установление соединения с сервером группы (S3GW). Время хранится в секундах с точностью до миллисекунд. В случае SSL, включает в себя время, потраченное на handshake.
- $upstream\_header\_time - время затраченное на получение заголовка ответа от сервера группы (S3GW). время хранится в секундах с точностью до миллисекунд.
- ```
  $upstream_http_x_amz_req_time_micros - время в микросекундах, затраченное сервисом S3 на обработку запроса, с момента поступления запроса, до передачи ответа. 
  ```
- $upstream\_http\_x\_amz\_request\_id - идентификатор запроса s3, [подробнее](https://docs.aws.amazon.com/AmazonS3/latest/API/get-request-ids.html)
- $upstream\_http\_ETag - значение [ETag](https://docs.aws.amazon.com/AmazonS3/latest/API/API_Object.html) объекта, не обязательное значение для части запросов
- $http\_user\_agent - имя клиента выполняющего запрос
- $http\_x\_amz\_content\_sha256 - хеш полезной нагрузки запроса. Применяется для подписи запроса в формате Amazon Signature Version 4. [Возможные значения](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-auth-using-authorization-header.html)
- $http\_authorization - строка авторизации с которой клиент выполнял запрос.
- ```
  $upstream_http_x_amz_err_code - содержит текстовое обозначение ошибки возникшей при выполнении запроса
  ```
- ```
  $upstream_http_x_amz_err_message - содержит описание ошибки возникшей при выполнении запроса
  ```

Примеры записей 

```
GET запрос
2026-04-02T11:56:07+03:00 - -> 192.168.99.15 -> 127.0.0.1:8007 "GET /test-warp2/UGff0UUa/2.sQ6o40wZMMkgmyOC.rnd HTTP/1.1" STcode=200 8388608 494 (1.443 = 0.000 + 0.040) 34976 800000000000014a0003fc911bbd81f4 \x2289aba11bd9b3c9045b58a8bd3d955ed7\x22 "MinIO (linux; amd64) minio-go/v7.0.75 warp/(dev)" "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" "AWS4-HMAC-SHA256 Credential=99fd1e49bba04c77IJ4T/20260402/us-east-1/s3/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=4e32761da80eefda89c795fcd77be23fbd80568c8c97801a5294fcd6aec19dab" - "-"

PUT запрос
2026-04-02T11:56:08+03:00 - -> 192.168.99.15 -> 127.0.0.1:8004 "PUT /test-warp2/hV8tg1pS/2.Glz7Yhs7oOR64N9X.rnd HTTP/1.1" STcode=200 0 8400809 (2.398 = 0.000 + 2.398) 2344773 8000000000000147000718a450dcf89a \x2201c5b0f9e72205cf9e04dc7eef743887\x22 "MinIO (linux; amd64) minio-go/v7.0.75 warp/(dev)" "STREAMING-AWS4-HMAC-SHA256-PAYLOAD" "AWS4-HMAC-SHA256 Credential=99fd1e49bba04c77IJ4T/20260402/us-east-1/s3/aws4_request,SignedHeaders=host;x-amz-content-sha256;x-amz-date;x-amz-decoded-content-length,Signature=ce818185f8de241007457d38c1793bcade2fc38ad0b70ea080de384b137a2236" - "-"

Запрос с ошибкой
2026-04-02T11:58:24+03:00 - -> 192.168.99.15 -> 127.0.0.1:8005 "GET /test-warp2/?location= HTTP/1.1" STcode=403 230 473 (0.001 = 0.000 + 0.001) 453 80000000000001480000e959e0e399ac - "MinIO (linux; amd64) minio-go/v7.0.75 warp/(dev)" "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855" "AWS4-HMAC-SHA256 Credential=99fd1e49bba04c77IJ4T/20260402/us-east-1/s3/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=98642c7181d7c67594baa282e722c2f6dc13602f375787c5d6fc5d5772f571f1" SignatureDoesNotMatch "The request signature we calculated does not match the signature you provided. Check your key and signing method."
```

## Структура лог файла haproxy на сервере балансировщик

структура имеет следующий вид

```
"%H %ci{%ac} -> %f{%fc} -> %b{%bc/%bq} -> %s{%sc/%sq/%rc} %r STCode=%ST %U %B %hrl %hsl [%Tu;%Tt;%Tw;%TR;%Tc;%Th;%Ta;%Tr;%Td;%Ti] %ts"
```

Описание параметров которые попадают в лог файл

- %H - имя узла сервера балансировщика %\[hostname\]
- %ci - ip адрес клиента %\[src\]
- %ac - суммарное количество активных, конкурентных подключений **%\[act\_conn\]**
- %f - имя frontend-а haproxy, в который поступил запрос **%\[fe\_name\]**
- %fc - кол-во активных установленных соединений к frontend haproxy **%\[fe\_conn\]**
- %b - имя backend haproxy, в который поступил запрос **%\[be\_name\]**
- %bc - кол-во успешно установленных соединений к backend haproxy **%\[be\_conn\]**
- %bq - размер очереди backend haproxy обрабатывающего запрос **%\[bc\_be\_queue\]**
- %s - имя сервера backend haproxy, на который был распределен запрос **%\[srv\_name\]**
- %sc - кол-во установленных соединение к серверу backend haproxy, обрабатывающего запрос **srv\_conn**
- %sq - размер очереди у сервера backend haproxy обрабатывающего запрос **%\[bc\_srv\_queue\]**
- %rc - порядковый номер повтора запроса в случае неуспеха на предыдущем шаге **retries**
- %r - http запрос  **http\_request**
- STCode=%ST - статус код http запроса **%\[txn.status\]**
- %U - кол-во байт переданных от клиента серверу **%\[bytes\_in\]**
- %B - кол-во байт переданных от сервера клиенту **%\[bytes\_out\]**
- %hrl - заголовки из запроса клиента:
  - Host длина строки до 30 символов. FQDN тенанта на который поступил запрос
  - authorization длина строки до 67 символов. Строка авторизации запроса
  - x-amz-content-sha256 длина строки до 48 символов. Алгоритм подписи полезной нагрузки использованный в запросе
- %hsl - заголовки из ответа клиенту:
  - x-amz-request-id длина строки до 80 символов. Уникальный идентификатор запроса S3
  - x-amz-err-code длина строки до 48 символов. Текстовое обозначение ошибки возникшей в процессе обработки запроса
  - x-amz-err-message длина строки до 130 символов. Содержит описание возникшей ошибки в процессе обработки запроса
  - x-amz-req-time-micros длина строки до 9 символов. Содержит информацию о времени обработки запроса кластером S3 в микросекундах.
- %Tu - общее расчетное время обработки запроса клиентом, с момента получения запроса сервисом haproxy, до закрытия соединения обрабатывающего запрос. Единицы измерения "мс"  **%\[txn.timer.user\]**
- %Tt - общая длительность жизни потока обрабатывавшего запрос с момента его открытия сервисом haproxy, до его закрытия. Единицы измерения "мс" **%\[fc.timer.total\]**
- %Tw - суммарное время нахождение запроса в очереди. Единицы измерения "мс" **%\[req.timer.queue\]**
- %TR - суммарное время затраченное на получение клиентского запроса, от полученного первого байта и до моментом получения пустую строку(конец заголовков HTTP). Единицы измерения "мс"  **HTTP%\[req.timer.hdr\]**
- %Tc - время затраченное на установку tcp соединения с сервером. Единицы измерения "мс" **%\[bc.timer.connect\]**
- %Th - время затраченное на принятие tcp соединения и выполнения рукопожатия(handshakes). Единицы измерения "мс" **%\[fc.timer.handshake\]**
- %Ta - суммарное активное время выполнения запроса с момента получения первого байта заголовка запроса, до передачи последнего байта тела ответа. Единицы измерения "мс" **%\[txn.timer.total\]**
- %Tr - время прошедшее с момента установки соединения с сервером, до момента передачи им полного заголовка ответа. Единицы измерения "мс" **%\[res.timer.hdr\]**
- %Td - суммарное время затраченное на отправку полезной нагрузки клиенту. Единицы измерения "мс" **%\[res.timer.data\]**
- %Ti - суммарное время между tcp handshakes и началом передачи http запроса. Единицы измерения "мс" **%\[req.timer.idle\]**
- %ts - статус завершения потока http, обозначается 2-мя символами. Комментарий к обозначениям доступен по [ссылке](https://www.haproxy.com/documentation/haproxy-configuration-manual/latest/#8.5) **%\[txn.sess\_term\_state\]**

Примеры записей 

```
GET запрос
Apr  2 11:58:24 localhost haproxy[3113733]: xnode05.vstoragedomain 127.0.0.1{3} -> http{1} -> s3{0/0} -> s3_1{0/0/0} GET /test-warp2/?location= HTTP/1.1 STCode=403 1032 468 new-s3.skala-r.loc AWS4-HMAC-SHA256 Credential=99fd1e49bba04c77IJ4T/20260402/us-east-1 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934c 80000000000001480000e959e0e399ac 453 SignatureDoesNotMatch The request signature we calculated does not match the signature you provided. Check your key and signing method. [1;1;0;0;0;0;1;1;0;0] --

PUT запрос
Apr  2 11:56:08 localhost haproxy[3113733]: xnode05.vstoragedomain 127.0.0.1{24} -> http{22} -> s3{21/0} -> s3_1{3/0/0} PUT /test-warp2/hV8tg1pS/2.Glz7Yhs7oOR64N9X.rnd HTTP/1.1 STCode=200 646 8400792 new-s3.skala-r.loc AWS4-HMAC-SHA256 Credential=99fd1e49bba04c77IJ4T/20260402/us-east-1 STREAMING-AWS4-HMAC-SHA256-PAYLOAD 8000000000000147000718a450dcf89a 2344773 - - [2399;2399;0;0;0;0;2399;2399;0;0] --

Запрос с ошибкой
Apr  2 11:58:24 localhost haproxy[3113733]: xnode05.vstoragedomain 127.0.0.1{3} -> http{1} -> s3{0/0} -> s3_1{0/0/0} GET /test-warp2/?location= HTTP/1.1 STCode=403 1032 468 new-s3.skala-r.loc AWS4-HMAC-SHA256 Credential=99fd1e49bba04c77IJ4T/20260402/us-east-1 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934c 80000000000001480000e959e0e399ac 453 SignatureDoesNotMatch The request signature we calculated does not match the signature you provided. Check your key and signing method. [1;1;0;0;0;0;1;1;0;0] --
```

Ссылка на источник по формированию структуры лог файла haproxy - [источник](https://www.haproxy.com/documentation/haproxy-configuration-manual/latest/)
