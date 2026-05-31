<?php
// ─── API ROUTER ───────────────────────────────────────────────────────────
declare(strict_types=1);
require_once __DIR__ . '/../includes/db.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

$method   = $_SERVER['REQUEST_METHOD'];
$endpoint = $_GET['endpoint'] ?? '';
$input    = json_decode(file_get_contents('php://input'), true) ?? [];

// ─── PRODUCTS ─────────────────────────────────────────────────────────────
if ($endpoint === 'products') {
    $db = get_db();

    if ($method === 'GET') {
        $rows = $db->query("SELECT * FROM products ORDER BY category, id")->fetchAll();
        foreach ($rows as &$r) $r['available'] = (bool)$r['available'];
        json_response($rows);
    }

    require_admin();

    if ($method === 'POST') {
        $stmt = $db->prepare("INSERT INTO products (category,name,description,price,image,available) VALUES (?,?,?,?,?,?)");
        $stmt->execute([
            $input['category'] ?? 'pizzas',
            $input['name'] ?? '',
            $input['description'] ?? '',
            (float)($input['price'] ?? 0),
            $input['image'] ?? '🍕',
            (int)(bool)($input['available'] ?? true),
        ]);
        json_response(['id' => (int)$db->lastInsertId(), 'ok' => true]);
    }

    if ($method === 'PUT') {
        $id = (int)($input['id'] ?? 0);
        if (!$id) json_response(['error' => 'id requerido'], 400);
        $stmt = $db->prepare("UPDATE products SET category=?,name=?,description=?,price=?,image=?,available=? WHERE id=?");
        $stmt->execute([
            $input['category'], $input['name'], $input['description'],
            (float)$input['price'], $input['image'],
            (int)(bool)$input['available'], $id,
        ]);
        json_response(['ok' => true]);
    }

    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if (!$id) json_response(['error' => 'id requerido'], 400);
        $db->prepare("DELETE FROM products WHERE id = ?")->execute([$id]);
        json_response(['ok' => true]);
    }
}

// ─── ORDERS ───────────────────────────────────────────────────────────────
if ($endpoint === 'orders') {
    $db = get_db();

    if ($method === 'GET') {
        require_admin();
        $orders = $db->query("SELECT * FROM orders ORDER BY id DESC")->fetchAll();
        foreach ($orders as &$o) {
            $items = $db->prepare("SELECT * FROM order_items WHERE order_id = ?");
            $items->execute([$o['id']]);
            $o['items'] = $items->fetchAll();
            foreach ($o['items'] as &$it) {
                $it['qty']   = (int)$it['qty'];
                $it['price'] = (float)$it['price'];
            }
            $o['total'] = (float)$o['total'];
        }
        json_response($orders);
    }

    if ($method === 'POST') {
        // Validate
        $errors = [];
        if (empty($input['mesa']))       $errors['mesa']       = 'Especifica el número de mesa';
        if (empty($input['tipo']))       $errors['tipo']       = 'Indica si es para comer aquí o para llevar';
        if (empty($input['metodo_pago'])) $errors['metodo_pago'] = 'Selecciona un método de pago';
        if (empty($input['items']))      $errors['items']      = 'El carrito está vacío';
        if ($errors) json_response(['errors' => $errors], 422);

        $total = array_reduce($input['items'], fn($s, $i) => $s + ($i['price'] * $i['qty']), 0.0);
        $now   = date('H:i');

        $db->prepare("INSERT INTO orders (mesa,tipo,metodo_pago,total,status,created_at) VALUES (?,?,?,?,?,?)")
           ->execute([$input['mesa'], $input['tipo'], $input['metodo_pago'], $total, 'nueva', $now]);
        $orderId = (int)$db->lastInsertId();

        $stmt = $db->prepare("INSERT INTO order_items (order_id,product_id,name,image,price,qty) VALUES (?,?,?,?,?,?)");
        foreach ($input['items'] as $item) {
            $stmt->execute([$orderId, $item['id'] ?? null, $item['name'], $item['image'] ?? '🍕', (float)$item['price'], (int)$item['qty']]);
        }

        json_response(['id' => $orderId, 'total' => $total, 'ok' => true]);
    }

    if ($method === 'DELETE') {
        require_admin();
        $id = (int)($_GET['id'] ?? 0);
        if ($id) {
            $db->prepare("DELETE FROM order_items WHERE order_id = ?")->execute([$id]);
            $db->prepare("DELETE FROM orders WHERE id = ?")->execute([$id]);
        } else {
            $db->exec("DELETE FROM order_items");
            $db->exec("DELETE FROM orders");
        }
        json_response(['ok' => true]);
    }
}

// ─── QR CODES ─────────────────────────────────────────────────────────────
if ($endpoint === 'qrcodes') {
    require_admin();
    $db = get_db();

    if ($method === 'GET') {
        json_response($db->query("SELECT * FROM qr_codes ORDER BY id DESC")->fetchAll());
    }
    if ($method === 'POST') {
        if (empty($input['label']) || empty($input['url'])) json_response(['error' => 'label y url son requeridos'], 400);
        $db->prepare("INSERT INTO qr_codes (label,url,created_at) VALUES (?,?,?)")->execute([$input['label'], $input['url'], date('d/m/Y')]);
        json_response(['id' => (int)$db->lastInsertId(), 'ok' => true]);
    }
    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if (!$id) json_response(['error' => 'id requerido'], 400);
        $db->prepare("DELETE FROM qr_codes WHERE id = ?")->execute([$id]);
        json_response(['ok' => true]);
    }
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────
if ($endpoint === 'settings') {
    if ($method === 'GET') {
        $s = get_all_settings();
        unset($s['admin_pin']); // never expose PIN
        json_response($s);
    }
    require_admin();
    if ($method === 'PUT') {
        $allowed = ['name','description','logo','primaryColor','accentColor','bgColor'];
        foreach ($allowed as $k) {
            if (isset($input[$k])) set_setting($k, $input[$k]);
        }
        json_response(['ok' => true]);
    }
}

// ─── AUTH ─────────────────────────────────────────────────────────────────
if ($endpoint === 'auth') {
    session_start();
    if ($method === 'POST') {
        $pin = get_setting('admin_pin', '1234');
        if (($input['pin'] ?? '') === $pin) {
            $_SESSION['admin_ok'] = true;
            json_response(['ok' => true]);
        }
        json_response(['error' => 'PIN incorrecto'], 401);
    }
    if ($method === 'DELETE') {
        session_destroy();
        json_response(['ok' => true]);
    }
}

// ─── CHANGE PIN ───────────────────────────────────────────────────────────
if ($endpoint === 'change-pin') {
    require_admin();
    if ($method === 'POST') {
        $current = get_setting('admin_pin', '1234');
        if (($input['current'] ?? '') !== $current) json_response(['error' => 'El PIN actual es incorrecto'], 400);
        if (strlen($input['new1'] ?? '') < 4) json_response(['error' => 'El nuevo PIN debe tener al menos 4 dígitos'], 400);
        if (($input['new1'] ?? '') !== ($input['new2'] ?? '')) json_response(['error' => 'Los PINs no coinciden'], 400);
        set_setting('admin_pin', $input['new1']);
        json_response(['ok' => true]);
    }
}

// ─── RESET ────────────────────────────────────────────────────────────────
if ($endpoint === 'reset') {
    require_admin();
    if ($method === 'POST') {
        $db = get_db();
        $what = $input['what'] ?? 'all';
        if ($what === 'orders' || $what === 'all') {
            $db->exec("DELETE FROM order_items");
            $db->exec("DELETE FROM orders");
        }
        if ($what === 'products' || $what === 'all') {
            $db->exec("DELETE FROM products");
            // Re-seed via db init by dropping and recreating
            $db->exec("DROP TABLE IF EXISTS products");
            $db->exec("
                CREATE TABLE products (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    category TEXT NOT NULL,
                    name TEXT NOT NULL,
                    description TEXT DEFAULT '',
                    price REAL NOT NULL,
                    image TEXT DEFAULT '🍕',
                    available INTEGER DEFAULT 1
                )
            ");
            init_db($db);
        }
        if ($what === 'all') {
            $db->exec("DELETE FROM qr_codes");
            $db->exec("DELETE FROM settings");
            init_db($db);
        }
        json_response(['ok' => true]);
    }
}

json_response(['error' => 'Endpoint no encontrado'], 404);
