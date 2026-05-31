<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/db.php';

$s = get_all_settings();
$primaryColor = $s['primaryColor'] ?? '#C0392B';
$accentColor  = $s['accentColor']  ?? '#E67E22';
$bgColor      = $s['bgColor']      ?? '#1a0a00';
$siteName     = htmlspecialchars($s['name'] ?? 'Pizza Nova');
$siteDesc     = htmlspecialchars($s['description'] ?? '');
$siteLogo     = $s['logo'] ?? '🍕';
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0"/>
  <title><?= $siteName ?> — QuickQR</title>
  <meta name="description" content="<?= $siteDesc ?>"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Lato:wght@300;400;700&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="assets/css/app.css"/>
  <style>
    :root {
      --primary: <?= $primaryColor ?>;
      --accent:  <?= $accentColor ?>;
      --bg:      <?= $bgColor ?>;
    }
  </style>
</head>
<body>

<!-- ═══ SPLASH ═══ -->
<div id="splash" class="splash">
  <div class="splash-logo" id="splash-logo">
    <svg width="80" height="80" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="var(--primary)" fill-opacity="0.2"/>
      <rect x="6" y="6" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
      <rect x="9" y="9" width="6" height="6" fill="var(--primary)"/>
      <rect x="22" y="6" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
      <rect x="25" y="9" width="6" height="6" fill="var(--primary)"/>
      <rect x="6" y="22" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
      <rect x="9" y="25" width="6" height="6" fill="var(--primary)"/>
      <rect x="22" y="22" width="5" height="5" rx="1" fill="var(--primary)"/>
      <rect x="29" y="22" width="5" height="5" rx="1" fill="var(--primary)"/>
      <rect x="22" y="29" width="5" height="5" rx="1" fill="var(--primary)"/>
      <rect x="29" y="29" width="5" height="5" rx="1" fill="var(--primary)"/>
    </svg>
  </div>
  <div class="splash-text">
    <div class="splash-brand pf">QuickQR</div>
    <div class="splash-sub lt">Menús digitales para restaurantes</div>
  </div>
  <div class="splash-dots">
    <span class="dot dot-active"></span>
    <span class="dot"></span>
    <span class="dot"></span>
  </div>
</div>

<!-- ═══ TOAST ═══ -->
<div id="toast" class="toast hidden"></div>

<!-- ═══ ORDER SUCCESS MODAL ═══ -->
<div id="order-success-overlay" class="overlay hidden" onclick="closeOrderSuccess()">
  <div class="drawer" style="background:#0d0500;text-align:center" onclick="event.stopPropagation()">
    <div style="font-size:64px;margin-bottom:16px">✅</div>
    <h2 class="pf" style="font-size:28px;margin-bottom:8px">¡Orden Enviada!</h2>
    <p class="lt" style="color:rgba(255,255,255,0.6);margin-bottom:24px">Tu pedido llegó a cocina</p>
    <div class="card" id="order-success-card" style="padding:20px;margin-bottom:24px;text-align:left"></div>
    <button class="btn-primary" style="width:100%" onclick="closeOrderSuccess()">Cerrar</button>
  </div>
</div>

<!-- ═══ CART DRAWER ═══ -->
<div id="cart-overlay" class="overlay hidden" onclick="closeCart()">
  <div class="drawer" onclick="event.stopPropagation()">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
      <h2 class="pf" id="cart-title" style="font-size:22px">🛒 Tu carrito</h2>
      <button onclick="closeCart()" style="background:rgba(255,255,255,0.1);border:none;color:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;font-family:'Lato',sans-serif">✕</button>
    </div>
    <div id="cart-content"></div>
  </div>
</div>

<!-- ═══ LANDING PAGE ═══ -->
<div id="page-landing" class="page hidden">
  <div class="landing-bg">
    <!-- NAV -->
    <nav class="landing-nav">
      <div style="display:flex;align-items:center;gap:10px">
        <svg width="36" height="36" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="40" height="40" rx="10" fill="var(--primary)" fill-opacity="0.15"/>
          <rect x="6" y="6" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
          <rect x="9" y="9" width="6" height="6" fill="var(--primary)"/>
          <rect x="22" y="6" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
          <rect x="25" y="9" width="6" height="6" fill="var(--primary)"/>
          <rect x="6" y="22" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
          <rect x="9" y="25" width="6" height="6" fill="var(--primary)"/>
          <rect x="22" y="22" width="5" height="5" rx="1" fill="var(--primary)"/>
          <rect x="29" y="22" width="5" height="5" rx="1" fill="var(--primary)"/>
          <rect x="22" y="29" width="5" height="5" rx="1" fill="var(--primary)"/>
          <rect x="29" y="29" width="5" height="5" rx="1" fill="var(--primary)"/>
        </svg>
        <span class="pf" style="font-size:22px;font-weight:900;letter-spacing:-0.5px">QuickQR</span>
      </div>
      <button class="btn-primary" onclick="showPage('menu')">Ver Demo</button>
    </nav>

    <!-- HERO -->
    <div class="landing-hero fade-in-up">
      <div class="landing-badge">PLATAFORMA DE MENÚS DIGITALES</div>
      <h1 class="pf landing-h1">Transforma tu menú en<br><span style="color:var(--primary)">una experiencia digital</span></h1>
      <p class="lt landing-subtitle">Tus clientes escanean un QR, ordenan desde su mesa y el pedido llega directo a cocina. Sin papel, sin esperas, sin errores.</p>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button class="btn-primary" style="padding:16px 36px;font-size:16px;border-radius:10px" onclick="showPage('menu')">Probar Demo →</button>
        <button class="btn-ghost" style="padding:16px 36px;font-size:16px">Solicitar Info</button>
      </div>
    </div>

    <!-- FEATURES -->
    <div class="features-grid">
      <?php
      $features = [
        ['📱','Menú QR','Genera códigos QR únicos para cada mesa de tu restaurante'],
        ['🛒','Pedidos en línea','Los clientes ordenan directamente desde su teléfono'],
        ['👨‍🍳','Panel de cocina','Cada orden llega con número, mesa y tipo de pedido'],
        ['📊','Dashboard','Métricas en tiempo real: ventas, órdenes y productos'],
        ['🔧','Administración','Edita precios, disponibilidad y catálogo desde un panel'],
        ['📄','Reportes PDF','Exporta el historial de ventas con un solo clic'],
      ];
      foreach ($features as $f): ?>
      <div class="feature-card">
        <div style="font-size:32px;margin-bottom:12px"><?= $f[0] ?></div>
        <div class="pf" style="font-size:17px;font-weight:700;margin-bottom:8px"><?= $f[1] ?></div>
        <div class="lt" style="font-size:13px;color:rgba(255,255,255,0.5);line-height:1.6"><?= $f[2] ?></div>
      </div>
      <?php endforeach; ?>
    </div>

    <!-- FOOTER -->
    <footer class="landing-footer">
      <div style="display:flex;align-items:center;gap:8px">
        <svg width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="40" height="40" rx="10" fill="var(--primary)" fill-opacity="0.15"/>
          <rect x="6" y="6" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
          <rect x="9" y="9" width="6" height="6" fill="var(--primary)"/>
          <rect x="22" y="6" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
          <rect x="25" y="9" width="6" height="6" fill="var(--primary)"/>
          <rect x="6" y="22" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/>
          <rect x="9" y="25" width="6" height="6" fill="var(--primary)"/>
          <rect x="22" y="22" width="5" height="5" rx="1" fill="var(--primary)"/>
          <rect x="29" y="22" width="5" height="5" rx="1" fill="var(--primary)"/>
          <rect x="22" y="29" width="5" height="5" rx="1" fill="var(--primary)"/>
          <rect x="29" y="29" width="5" height="5" rx="1" fill="var(--primary)"/>
        </svg>
        <span class="pf" style="font-weight:700;font-size:16px">QuickQR</span>
      </div>
      <div class="lt" style="font-size:13px;color:rgba(255,255,255,0.35)">
        Desarrollado por <span style="color:var(--primary);font-weight:700">Claude / Anthropic</span> · <?= date('Y') ?>
      </div>
    </footer>
  </div>
</div>

<!-- ═══ MENU PAGE ═══ -->
<div id="page-menu" class="page hidden" style="background:var(--bg);min-height:100vh;color:#fff">
  <!-- HEADER -->
  <div class="menu-header">
    <div class="menu-header-inner">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
        <div style="display:flex;align-items:center;gap:10px">
          <span id="menu-logo" style="font-size:36px"><?= $siteLogo ?></span>
          <div>
            <div class="pf" id="menu-name" style="font-size:20px;font-weight:900;letter-spacing:-0.5px"><?= $siteName ?></div>
            <div class="lt" id="menu-desc" style="font-size:11px;color:rgba(255,255,255,0.5)"><?= $siteDesc ?></div>
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button onclick="showPage('adminLogin')" style="background:rgba(255,255,255,0.1);border:none;color:rgba(255,255,255,0.5);border-radius:8px;padding:6px 10px;cursor:pointer;font-size:16px" title="Admin">⚙️</button>
          <button onclick="openCart()" id="cart-btn" style="background:var(--primary);border:none;border-radius:12px;padding:10px 16px;cursor:pointer;display:flex;align-items:center;gap:8px;position:relative">
            <span style="font-size:18px">🛒</span>
            <span id="cart-badge" class="badge hidden" style="position:absolute;top:-6px;right:-6px"></span>
            <span id="cart-total-btn" class="lt hidden" style="color:#fff;font-weight:700;font-size:13px"></span>
          </button>
        </div>
      </div>
      <!-- CATEGORY CHIPS -->
      <div id="category-chips" style="display:flex;gap:8px;overflow-x:auto;padding-bottom:16px;scrollbar-width:none"></div>
    </div>
  </div>

  <!-- PRODUCTS -->
  <div id="products-grid" style="padding:16px 20px 120px;max-width:700px;margin:0 auto"></div>

  <!-- FOOTER -->
  <div style="position:fixed;bottom:0;left:0;right:0;background:rgba(10,4,0,0.95);backdrop-filter:blur(10px);padding:12px 20px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;z-index:20">
    <div style="display:flex;align-items:center;justify-content:center;gap:6px">
      <svg width="16" height="16" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="10" fill="#C0392B" fill-opacity="0.15"/><rect x="6" y="6" width="12" height="12" rx="2" stroke="#C0392B" stroke-width="2.5"/><rect x="9" y="9" width="6" height="6" fill="#C0392B"/><rect x="22" y="6" width="12" height="12" rx="2" stroke="#C0392B" stroke-width="2.5"/><rect x="25" y="9" width="6" height="6" fill="#C0392B"/><rect x="6" y="22" width="12" height="12" rx="2" stroke="#C0392B" stroke-width="2.5"/><rect x="9" y="25" width="6" height="6" fill="#C0392B"/><rect x="22" y="22" width="5" height="5" rx="1" fill="#C0392B"/><rect x="29" y="22" width="5" height="5" rx="1" fill="#C0392B"/><rect x="22" y="29" width="5" height="5" rx="1" fill="#C0392B"/><rect x="29" y="29" width="5" height="5" rx="1" fill="#C0392B"/></svg>
      <span class="lt" style="font-size:11px;color:rgba(255,255,255,0.3)">Powered by <span style="color:#C0392B;font-weight:700">QuickQR</span></span>
    </div>
  </div>
</div>

<!-- ═══ ADMIN LOGIN PAGE ═══ -->
<div id="page-adminLogin" class="page hidden" style="background:var(--bg);min-height:100vh;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;flex-direction:column;gap:20px">
  <div class="card" style="padding:40px;max-width:360px;width:100%;text-align:center">
    <div style="display:flex;justify-content:center;margin-bottom:14px">
      <svg width="52" height="52" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="10" fill="var(--primary)" fill-opacity="0.2"/><rect x="6" y="6" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/><rect x="9" y="9" width="6" height="6" fill="var(--primary)"/><rect x="22" y="6" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/><rect x="25" y="9" width="6" height="6" fill="var(--primary)"/><rect x="6" y="22" width="12" height="12" rx="2" stroke="var(--primary)" stroke-width="2.5"/><rect x="9" y="25" width="6" height="6" fill="var(--primary)"/><rect x="22" y="22" width="5" height="5" rx="1" fill="var(--primary)"/><rect x="29" y="22" width="5" height="5" rx="1" fill="var(--primary)"/><rect x="22" y="29" width="5" height="5" rx="1" fill="var(--primary)"/><rect x="29" y="29" width="5" height="5" rx="1" fill="var(--primary)"/></svg>
    </div>
    <h2 class="pf" style="font-size:24px;margin-bottom:4px">Acceso Administrador</h2>
    <p class="lt" style="color:rgba(255,255,255,0.5);font-size:13px;margin-bottom:24px">Ingresa tu PIN para continuar</p>
    <input class="input-field" type="password" inputmode="numeric" maxlength="8" id="pin-input" placeholder="••••"
      style="text-align:center;font-size:24px;letter-spacing:12px;margin-bottom:8px"
      onkeydown="if(event.key==='Enter') adminLogin()"/>
    <div id="pin-error" class="lt hidden" style="color:#f87171;font-size:13px;margin-bottom:12px"></div>
    <div style="margin-top:16px;display:flex;gap:10px">
      <button class="btn-primary" style="flex:1" onclick="adminLogin()">Entrar</button>
      <button class="btn-outline" style="flex:1" onclick="showPage('menu')">Cancelar</button>
    </div>
    <p class="lt" style="margin-top:16px;font-size:11px;color:rgba(255,255,255,0.25)">PIN demo: 1234</p>
  </div>
</div>

<!-- ═══ ADMIN PAGE ═══ -->
<div id="page-admin" class="page hidden admin-panel">
  <!-- HEADER -->
  <div id="admin-header" style="padding:16px 24px;display:flex;align-items:center;justify-content:space-between;background:var(--primary)">
    <div style="display:flex;align-items:center;gap:10px">
      <svg width="32" height="32" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="10" fill="#fff" fill-opacity="0.15"/><rect x="6" y="6" width="12" height="12" rx="2" stroke="#fff" stroke-width="2.5"/><rect x="9" y="9" width="6" height="6" fill="#fff"/><rect x="22" y="6" width="12" height="12" rx="2" stroke="#fff" stroke-width="2.5"/><rect x="25" y="9" width="6" height="6" fill="#fff"/><rect x="6" y="22" width="12" height="12" rx="2" stroke="#fff" stroke-width="2.5"/><rect x="9" y="25" width="6" height="6" fill="#fff"/><rect x="22" y="22" width="5" height="5" rx="1" fill="#fff"/><rect x="29" y="22" width="5" height="5" rx="1" fill="#fff"/><rect x="22" y="29" width="5" height="5" rx="1" fill="#fff"/><rect x="29" y="29" width="5" height="5" rx="1" fill="#fff"/></svg>
      <div>
        <div class="pf" style="color:#fff;font-size:20px;font-weight:700">Panel Administrador</div>
        <div class="lt" id="admin-site-name" style="color:rgba(255,255,255,0.7);font-size:12px"><?= $siteName ?></div>
      </div>
    </div>
    <div style="display:flex;gap:8px">
      <button onclick="showPage('menu')" style="background:rgba(255,255,255,0.2);border:none;color:#fff;padding:8px 16px;border-radius:8px;cursor:pointer;font-family:'Lato',sans-serif;font-weight:700;font-size:13px">← Menú</button>
      <button onclick="showPage('landing')" style="background:rgba(255,255,255,0.12);border:none;color:rgba(255,255,255,0.8);padding:8px 16px;border-radius:8px;cursor:pointer;font-family:'Lato',sans-serif;font-weight:700;font-size:13px">🏠 Inicio</button>
      <button onclick="adminLogout()" style="background:rgba(255,255,255,0.08);border:none;color:rgba(255,255,255,0.6);padding:8px 16px;border-radius:8px;cursor:pointer;font-family:'Lato',sans-serif;font-weight:700;font-size:13px">Salir</button>
    </div>
  </div>

  <!-- TABS -->
  <div style="display:flex;border-bottom:1px solid #eee;padding:0 24px;overflow-x:auto">
    <?php foreach(['dashboard'=>'📊 Dashboard','productos'=>'📋 Productos','ordenes'=>'🧾 Órdenes','qr'=>'📱 Códigos QR','ajustes'=>'⚙️ Ajustes'] as $id=>$label): ?>
    <button class="tab-btn" id="tab-<?= $id ?>" onclick="switchTab('<?= $id ?>')"><?= $label ?></button>
    <?php endforeach; ?>
  </div>

  <!-- TAB CONTENT -->
  <div style="padding:24px;max-width:960px;margin:0 auto">
    <div id="tab-content-dashboard" class="tab-content"></div>
    <div id="tab-content-productos" class="tab-content hidden"></div>
    <div id="tab-content-ordenes"  class="tab-content hidden"></div>
    <div id="tab-content-qr"       class="tab-content hidden"></div>
    <div id="tab-content-ajustes"  class="tab-content hidden"></div>
  </div>

  <footer style="border-top:1px solid #f0e8dc;padding:16px 24px;text-align:center">
    <span class="lt" style="font-size:12px;color:#bbb">QuickQR — Sistema de menús digitales · Desarrollado por <span style="color:var(--primary);font-weight:700">Claude / Anthropic</span></span>
  </footer>
</div>

<script src="assets/js/app.js"></script>
<script>
  // Pass PHP settings to JS
  window.SITE_SETTINGS = <?= json_encode(['name'=>$s['name']??'Pizza Nova','description'=>$s['description']??'','logo'=>$s['logo']??'🍕','primaryColor'=>$primaryColor,'bgColor'=>$bgColor], JSON_UNESCAPED_UNICODE) ?>;
</script>
</body>
</html>
