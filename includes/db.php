<?php
// ─── DATABASE (SQLite) ────────────────────────────────────────────────────
define('DB_PATH', __DIR__ . '/../data/quickqr.db');

function get_db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;

    if (!is_dir(dirname(DB_PATH))) {
        mkdir(dirname(DB_PATH), 0755, true);
    }

    $pdo = new PDO('sqlite:' . DB_PATH);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA journal_mode=WAL');
    init_db($pdo);
    return $pdo;
}

function init_db(PDO $db): void {
    $db->exec("
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS products (
            id       INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            name     TEXT NOT NULL,
            description TEXT DEFAULT '',
            price    REAL NOT NULL,
            image    TEXT DEFAULT '🍕',
            available INTEGER DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS orders (
            id        INTEGER PRIMARY KEY AUTOINCREMENT,
            mesa      TEXT NOT NULL,
            tipo      TEXT NOT NULL,
            metodo_pago TEXT NOT NULL,
            total     REAL NOT NULL,
            status    TEXT DEFAULT 'nueva',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id   INTEGER NOT NULL,
            product_id INTEGER,
            name       TEXT NOT NULL,
            image      TEXT DEFAULT '🍕',
            price      REAL NOT NULL,
            qty        INTEGER NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS qr_codes (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            label      TEXT NOT NULL,
            url        TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
    ");

    // Seed settings if empty
    $count = $db->query("SELECT COUNT(*) FROM settings")->fetchColumn();
    if ($count == 0) {
        $defaults = [
            'name'         => 'Pizza Nova',
            'description'  => 'La mejor pizza artesanal de la ciudad',
            'logo'         => '🍕',
            'primaryColor' => '#C0392B',
            'accentColor'  => '#E67E22',
            'bgColor'      => '#1a0a00',
            'admin_pin'    => '1234',
        ];
        $stmt = $db->prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
        foreach ($defaults as $k => $v) $stmt->execute([$k, $v]);
    }

    // Seed products if empty
    $count = $db->query("SELECT COUNT(*) FROM products")->fetchColumn();
    if ($count == 0) {
        $products = [
            ['combos','Combo Familiar','Pizza grande + 4 refrescos + pan de ajo',320,'🍕',1],
            ['combos','Combo Pareja','Pizza mediana + 2 refrescos',185,'🍕',1],
            ['combos','Combo Personal','Pizza personal + 1 refresco + palitos',120,'🍕',1],
            ['pizzas','Margarita','Salsa de tomate, mozzarella, albahaca fresca',95,'🍕',1],
            ['pizzas','Pepperoni','Salsa de tomate, mozzarella, pepperoni premium',115,'🍕',1],
            ['pizzas','Hawaiana','Salsa de tomate, mozzarella, jamón, piña',110,'🍕',1],
            ['pizzas','BBQ Pollo','Salsa BBQ, mozzarella, pollo asado, cebolla',125,'🍕',1],
            ['pizzas','4 Quesos','Mozzarella, gorgonzola, parmesano, gouda',130,'🍕',0],
            ['acompañamientos','Pan de Ajo','Pan artesanal con mantequilla de ajo y perejil',35,'🥖',1],
            ['acompañamientos','Palitos de Queso','Palitos dorados rellenos de mozzarella',45,'🧀',1],
            ['acompañamientos','Ensalada César','Lechuga romana, crutones, aderezo César',55,'🥗',1],
            ['acompañamientos','Alitas Buffalo','Alitas crujientes con salsa buffalo picante',75,'🍗',1],
            ['refrescos','Coca-Cola','350ml bien fría',25,'🥤',1],
            ['refrescos','Sprite','350ml bien fría',25,'🥤',1],
            ['refrescos','Agua Natural','500ml',18,'💧',1],
            ['bebidas','Limonada Natural','Limonada fresca con hierbabuena',35,'🍋',1],
            ['bebidas','Té Helado','Té negro con limón y menta',30,'🧊',1],
            ['bebidas','Cerveza','Botella 355ml',45,'🍺',1],
        ];
        $stmt = $db->prepare("INSERT INTO products (category,name,description,price,image,available) VALUES (?,?,?,?,?,?)");
        foreach ($products as $p) $stmt->execute($p);
    }

    // Seed QR codes if empty
    $count = $db->query("SELECT COUNT(*) FROM qr_codes")->fetchColumn();
    if ($count == 0) {
        $qrs = [
            ['Mesa 1', 'https://pizzanova.mx/mesa/1', '2024-01-15'],
            ['Mesa 2', 'https://pizzanova.mx/mesa/2', '2024-01-15'],
        ];
        $stmt = $db->prepare("INSERT INTO qr_codes (label,url,created_at) VALUES (?,?,?)");
        foreach ($qrs as $q) $stmt->execute($q);
    }
}

function get_setting(string $key, string $default = ''): string {
    $db = get_db();
    $row = $db->prepare("SELECT value FROM settings WHERE key = ?");
    $row->execute([$key]);
    $r = $row->fetch();
    return $r ? $r['value'] : $default;
}

function get_all_settings(): array {
    $db = get_db();
    $rows = $db->query("SELECT key, value FROM settings")->fetchAll();
    $out = [];
    foreach ($rows as $r) $out[$r['key']] = $r['value'];
    return $out;
}

function set_setting(string $key, string $value): void {
    $db = get_db();
    $db->prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)")->execute([$key, $value]);
}

function json_response(mixed $data, int $code = 200): never {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function require_admin(): void {
    session_start();
    if (empty($_SESSION['admin_ok'])) {
        json_response(['error' => 'No autorizado'], 401);
    }
}
