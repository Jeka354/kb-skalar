---
title: "Конфигурации Nginx и Haproxy"
description: "Материал по машине МХД.О: конфигурации nginx и haproxy."
sidebar_position: 10
tags: [reference]
machine: mxd-o
version: "X.Y (уточнить)"
---

<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->

Ссылка на инструкцию по настройке серверов для работы с диагностическим дампом - Подготовка серверов к работе с диагностическим дампом&lt;!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «Подготовка серверов к работе с диагностическим дампом.md» -->

**Конфигурационный файл nginx для серверов хранения**  Развернуть исходный код

```java
<pre>user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log crit;
pid /run/nginx.pid;
worker_rlimit_nofile 884736;# 65536;

# Load dynamic modules. See /usr/share/doc/nginx/README.dynamic.
include /usr/share/nginx/modules/*.conf;

events {
    use epoll;
    multi_accept on;
    worker_connections 8192;
}

http {

    log_format main     &apos;$time_iso8601 $http_x_forwarded_for -&gt; $remote_addr -&gt; $upstream_addr &quot;$request&quot; STcode=$status $body_bytes_sent $request_length &apos;
                        &apos;($request_time = $upstream_connect_time + $upstream_header_time) $upstream_http_x_amz_request_id $upstream_http_ETag &apos;
                        &apos;&quot;$http_user_agent&quot; &quot;$http_x_amz_content_sha256&quot; &quot;$http_authorization&quot;&apos;;

&nbsp; &nbsp; log_format base &nbsp; &nbsp; &apos;$time_iso8601 $remote_addr &quot;$request&quot; &apos;
                        &apos;$status $body_bytes_sent &quot;$http_referer&quot; &apos;
                        &apos;&quot;$http_user_agent&quot; &quot;$http_x_forwarded_for&quot;&apos;;

&nbsp; &nbsp; access_log  /var/log/nginx/access.log  base buffer=20m flush=1m;

    sendfile            on;
    tcp_nopush          on;
    keepalive_timeout   65;
    types_hash_max_size 4096;

    include             /etc/nginx/mime.types;
    default_type        application/octet-stream;
 &nbsp; &nbsp;server_names_hash_max_size 2048;
    server_names_hash_bucket_size 1024;
    client_header_buffer_size 22k;
    large_client_header_buffers 80 32k;

&nbsp; &nbsp; # Load modular configuration files from the /etc/nginx/conf.d directory.
    # See http://nginx.org/en/docs/ngx_core_module.html#include
    # for more information.
    include /etc/nginx/conf.d/*.conf;

    server {
        listen       80;
        listen       [::]:80;
        server_name  _;
        root         /usr/share/nginx/html;

        # Load configuration files for the default server block.
        include /etc/nginx/default.d/*.conf;

        error_page 404 /404.html;
        location = /404.html {
        }

        error_page 500 502 503 504 /50x.html;
        location = /50x.html {
        }
    }

}</pre>
```

**Конфигурационный файл haproxy**  Развернуть исходный код

```java
<pre>global
    chroot      /var/lib/haproxy
    maxconn     524288
    user        haproxy
    group       haproxy
    daemon
    stats socket /var/lib/haproxy/stats
    tune.bufsize            22528
    log 127.0.0.1:514   local3

  defaults
    mode                    http
    log                     global
    option                  dontlognull
    option                  http-keep-alive
    option                  redispatch
    retries                 3
    timeout http-request    10s
    timeout queue           1m
    timeout connect         5s
    timeout client          10s
    timeout server          30s
    timeout http-keep-alive 40s
    timeout check           10s
    timeout client-fin      1s
    timeout server-fin      1s
    maxconn                 524288
    mode                    http
    log-format          &quot;%H %ci{%ac} -&gt; %f{%fc} -&gt; %b{%bc/%bq} -&gt; %s{%sc/%sq/%rc} %r STCode=%ST %B %U %hrl %hsl [%Tu;%Tt;%Tw;%TR;%Tc;%Th;%Ta;%Tr;%Td;%Ti] %ts&quot;

 listen stats
    bind :9000
    stats enable
    stats uri /haproxy_stats
    stats realm Haproxy_Stats_Skala
    stats auth &lt;Логин администратора&gt;:&lt;Пароль администратора&gt;
    stats auth &lt;Логин оператора&gt;:&lt;Пароль оператора&gt;
    stats admin if TRUE</pre>
```

**Содержимое файла конфигурации /etc/logrotate.d/haproxy** Развернуть исходный код

```java
<pre>/var/log/haproxy/haproxy*.log {
    daily
    rotate 93
    missingok
    notifempty
    compress
    sharedscripts
    postrotate
        /bin/kill -HUP `cat /var/run/syslogd.pid 2&gt; /dev/null` 2&gt; /dev/null || true
        /bin/kill -HUP `cat /var/run/rsyslogd.pid 2&gt; /dev/null` 2&gt; /dev/null || true
    endscript
}</pre>
```
