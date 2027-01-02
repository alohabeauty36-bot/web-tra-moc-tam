<?php
// Địa chỉ không có trang. Địa chỉ cũ đã được .htaccess chuyển hướng trước khi tới đây.
http_response_code(404);
header('Content-Type: text/html; charset=UTF-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-cache');
readfile(__DIR__.'/404.html');
