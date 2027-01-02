<?php
// Địa chỉ không có trang. Danh mục, bài viết đổi tên thì số ở cuối vẫn giữ: tìm đúng số đó rồi chuyển hẳn sang địa chỉ mới.
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if (preg_match('~^/(danh-muc|tin-tuc)/(?:[a-z0-9-]*-)?(\d{1,12})(/trang/\d{1,4})?/?$~', $path, $m)) {
    foreach (glob(__DIR__."/$m[1]/*", GLOB_ONLYDIR) ?: [] as $dir) {
        if (preg_match("~(?:^|-)$m[2]$~", basename($dir))) {
            $page = isset($m[3]) && is_dir($dir.$m[3]) ? $m[3] : '';
            header("Location: /$m[1]/".basename($dir)."$page/", true, 301);
            exit;
        }
    }
}
http_response_code(404);
header('Content-Type: text/html; charset=UTF-8');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-cache');
readfile(__DIR__.'/404.html');
