-- Configuración de seguridad inicial (PIN / Contraseña por defecto, auto-hasheada a BCrypt al primer uso)
INSERT INTO configuracion_seguridad (clave, valor) VALUES ('APP_PASSWORD', '1234')
ON CONFLICT (clave) DO NOTHING;

-- 3 Wallets Principales Oficiales (1 por contexto)
INSERT INTO wallets (id, nombre, contexto) VALUES
    (1, 'Cartera Inmobiliaria', 'REAL_ESTATE'),
    (2, 'Casa',                 'HOME'),
    (3, 'Cuenta Principal',     'PERSONAL')
ON CONFLICT (id) DO NOTHING;

-- Sincronizar secuencia de wallets antes de insertar wallets secundarias sin ID explícito
SELECT setval(pg_get_serial_sequence('wallets', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM wallets;

-- Wallet de ahorro en PERSONAL (idempotente, sin colisionar IDs existentes)
INSERT INTO wallets (nombre, contexto)
SELECT 'Ahorro Personal', 'PERSONAL'
WHERE NOT EXISTS (
    SELECT 1
    FROM wallets
    WHERE contexto = 'PERSONAL'
      AND LOWER(nombre) LIKE '%ahorro%'
);

-- Catálogo limpio de Categorías reales por defecto
INSERT INTO categorias (nombre, contexto) VALUES
    ('Alquiler Mensual',  'REAL_ESTATE'),
    ('IBI',               'REAL_ESTATE'),
    ('Comunidad',         'REAL_ESTATE'),
    ('Seguro',            'REAL_ESTATE'),
    ('Reparaciones',      'REAL_ESTATE'),
    ('Suministros',       'REAL_ESTATE'),
    ('Traspaso Interno',  'REAL_ESTATE'),
    ('Supermercado',      'HOME'),
    ('Suministros',       'HOME'),
    ('Seguro',            'HOME'),
    ('Reparaciones',      'HOME'),
    ('Ocio',              'HOME'),
    ('Traspaso Interno',  'HOME'),
    ('Nómina / Ingresos', 'PERSONAL'),
    ('Supermercado',      'PERSONAL'),
    ('Ocio',              'PERSONAL'),
    ('Suministros',       'PERSONAL'),
    ('Traspaso Interno',  'PERSONAL')
ON CONFLICT (nombre, contexto) DO NOTHING;

-- Actualizar contrato bimestral de la plaza de garaje FLECHA-PLAZA-47 / David Paellas si existe
UPDATE contratos c
SET periodicidad = 'BIMESTRAL'
FROM inmuebles i, inquilinos q
WHERE c.inmueble_id = i.id
  AND c.inquilino_id = q.id
  AND (i.referencia = 'FLECHA-PLAZA-47' OR q.nombre ILIKE '%David Paellas%' OR (c.importe_mensual = 140.00 AND i.tipo = 'GARAJE'))
  AND c.periodicidad <> 'BIMESTRAL';

-- Ajustar secuencias respetando tablas vacías (is_called = false si MAX(id) es NULL)
SELECT setval(pg_get_serial_sequence('wallets', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM wallets;
SELECT setval(pg_get_serial_sequence('categorias', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM categorias;
SELECT setval(pg_get_serial_sequence('inmuebles', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM inmuebles;
SELECT setval(pg_get_serial_sequence('inquilinos', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM inquilinos;
SELECT setval(pg_get_serial_sequence('contratos', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM contratos;
SELECT setval(pg_get_serial_sequence('transacciones', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM transacciones;
