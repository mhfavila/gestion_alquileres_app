select * from inquilinos;
select * from transacciones;
select * from inmuebles;
select * from wallets;
select * from categorias;
select * from contratos;

select * from configuracion_seguridad;

UPDATE configuracion_seguridad
SET valor = '1234', actualizado_en = CURRENT_TIMESTAMP
WHERE clave = 'APP_PASSWORD';

SELECT setval(pg_get_serial_sequence('wallets', 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM wallets;




BEGIN;

-- ============================================================================
-- 1. CATEGORÍAS NECESARIAS PARA MAYO 2026 (REAL_ESTATE Y HOME)
-- ============================================================================
INSERT INTO categorias (nombre, contexto) VALUES
    ('Alquiler Mensual', 'REAL_ESTATE'),
    ('Salarios', 'HOME'),
    ('Supermercados', 'HOME'),
    ('Chino y Bazar', 'HOME'),
    ('Mobiliario', 'HOME'),
    ('Suplementación', 'HOME'),
    ('Reparaciones Vehículos', 'HOME'),
    ('ITV', 'HOME'),
    ('Conciertos y discotecas', 'HOME'),
    ('Suscripciones', 'HOME'),
	('Dinero Eva', 'HOME'),
    ('Dinero Eva otros', 'HOME'),
    ('Otros Gastos Casa', 'HOME')
ON CONFLICT (nombre, contexto) DO NOTHING;

-- ============================================================================
-- 2. INMUEBLES ACTIVOS EN MAYO 2026 (REAL_ESTATE)
-- ============================================================================
INSERT INTO inmuebles (tipo, direccion, referencia, metros, contexto)
SELECT 'PISO', 'Piso Las Villas', 'LAS-VILLAS-PISO', 90, 'REAL_ESTATE'
WHERE NOT EXISTS (SELECT 1 FROM inmuebles WHERE referencia = 'LAS-VILLAS-PISO' AND contexto = 'REAL_ESTATE');

INSERT INTO inmuebles (tipo, direccion, referencia, metros, contexto)
SELECT 'GARAJE', 'Plaza Garaje Las Villas (Elisa)', 'LAS-VILLAS-GAR-ELI', 15, 'REAL_ESTATE'
WHERE NOT EXISTS (SELECT 1 FROM inmuebles WHERE referencia = 'LAS-VILLAS-GAR-ELI' AND contexto = 'REAL_ESTATE');

INSERT INTO inmuebles (tipo, direccion, referencia, metros, contexto)
SELECT 'GARAJE', 'Plaza Garaje Las Villas, Plaza 31', 'LAS-VILLAS-PLAZA-31', 15, 'REAL_ESTATE'
WHERE NOT EXISTS (SELECT 1 FROM inmuebles WHERE referencia = 'LAS-VILLAS-PLAZA-31' AND contexto = 'REAL_ESTATE');

INSERT INTO inmuebles (tipo, direccion, referencia, metros, contexto)
SELECT 'GARAJE', 'Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 47', 'FLECHA-PLAZA-47', 20, 'REAL_ESTATE'
WHERE NOT EXISTS (SELECT 1 FROM inmuebles WHERE referencia = 'FLECHA-PLAZA-47' AND contexto = 'REAL_ESTATE');

INSERT INTO inmuebles (tipo, direccion, referencia, metros, contexto)
SELECT 'GARAJE', 'Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49', 'FLECHA-PLAZA-49', 20, 'REAL_ESTATE'
WHERE NOT EXISTS (SELECT 1 FROM inmuebles WHERE referencia = 'FLECHA-PLAZA-49' AND contexto = 'REAL_ESTATE');

select * im

-- ============================================================================
-- 3. INQUILINOS DE MAYO 2026 (REAL_ESTATE)
-- ============================================================================
INSERT INTO inquilinos (nombre, documento, contexto) VALUES
    ('Elisa (Piso Las Villas)', 'MAY26-ELI-PISO', 'REAL_ESTATE'),
    ('Elisa (Garaje Las Villas)', 'MAY26-ELI-GAR', 'REAL_ESTATE'),
    ('Carlos del Conde Fernández', 'MAY26-CARLOS-31', 'REAL_ESTATE'),
    ('David Paellas (Mª Aránzazu Álvarez)', 'MAY26-DAVID-47', 'REAL_ESTATE'),
    ('José (Marta Isabel)', 'MAY26-JOSE-49', 'REAL_ESTATE')
ON CONFLICT (documento, contexto) DO NOTHING;

-- ============================================================================
-- 4. CONTRATOS VIGENTES DESDE MAYO 2026 (REAL_ESTATE)
-- ============================================================================
INSERT INTO contratos (inmueble_id, inquilino_id, fecha_inicio, fecha_fin, importe_mensual, fianza, contexto)
SELECT i.id, q.id, DATE '2026-05-01', NULL, 500.00, 500.00, 'REAL_ESTATE'
FROM inmuebles i, inquilinos q
WHERE i.referencia = 'LAS-VILLAS-PISO' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-ELI-PISO' AND q.contexto = 'REAL_ESTATE'
  AND NOT EXISTS (SELECT 1 FROM contratos c WHERE c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE');

INSERT INTO contratos (inmueble_id, inquilino_id, fecha_inicio, fecha_fin, importe_mensual, fianza, contexto)
SELECT i.id, q.id, DATE '2026-05-01', NULL, 120.00, 120.00, 'REAL_ESTATE'
FROM inmuebles i, inquilinos q
WHERE i.referencia = 'LAS-VILLAS-GAR-ELI' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-ELI-GAR' AND q.contexto = 'REAL_ESTATE'
  AND NOT EXISTS (SELECT 1 FROM contratos c WHERE c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE');

INSERT INTO contratos (inmueble_id, inquilino_id, fecha_inicio, fecha_fin, importe_mensual, fianza, contexto)
SELECT i.id, q.id, DATE '2026-05-01', NULL, 55.00, 55.00, 'REAL_ESTATE'
FROM inmuebles i, inquilinos q
WHERE i.referencia = 'LAS-VILLAS-PLAZA-31' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-CARLOS-31' AND q.contexto = 'REAL_ESTATE'
  AND NOT EXISTS (SELECT 1 FROM contratos c WHERE c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE');

INSERT INTO contratos (inmueble_id, inquilino_id, fecha_inicio, fecha_fin, importe_mensual, fianza, periodicidad, contexto)
SELECT i.id, q.id, DATE '2026-05-01', NULL, 140.00, 70.00, 'BIMESTRAL', 'REAL_ESTATE'
FROM inmuebles i, inquilinos q
WHERE i.referencia = 'FLECHA-PLAZA-47' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-DAVID-47' AND q.contexto = 'REAL_ESTATE'
  AND NOT EXISTS (SELECT 1 FROM contratos c WHERE c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE');

INSERT INTO contratos (inmueble_id, inquilino_id, fecha_inicio, fecha_fin, importe_mensual, fianza, contexto)
SELECT i.id, q.id, DATE '2026-05-01', NULL, 70.00, 70.00, 'REAL_ESTATE'
FROM inmuebles i, inquilinos q
WHERE i.referencia = 'FLECHA-PLAZA-49' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-JOSE-49' AND q.contexto = 'REAL_ESTATE'
  AND NOT EXISTS (SELECT 1 FROM contratos c WHERE c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE');

-- ============================================================================
-- 5. INGRESOS DE MAYO 2026 EN REAL_ESTATE (Total: 885.00 €)
-- ============================================================================
INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, inmueble_id, contrato_id, ocr_procesado)
SELECT 500.00, 'INGRESO', DATE '2026-05-05', 'Alquiler mensual (2026-05) - Piso Las Villas (ELISA)', 'REAL_ESTATE', w.id, cat.id, i.id, c.id, FALSE
FROM wallets w, categorias cat, inmuebles i, contratos c, inquilinos q
WHERE w.contexto = 'REAL_ESTATE' AND cat.nombre = 'Alquiler Mensual' AND cat.contexto = 'REAL_ESTATE'
  AND i.referencia = 'LAS-VILLAS-PISO' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-ELI-PISO' AND q.contexto = 'REAL_ESTATE'
  AND c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, inmueble_id, contrato_id, ocr_procesado)
SELECT 120.00, 'INGRESO', DATE '2026-05-05', 'Alquiler mensual (2026-05) - Plaza Garaje Las Villas (ELISA)', 'REAL_ESTATE', w.id, cat.id, i.id, c.id, FALSE
FROM wallets w, categorias cat, inmuebles i, contratos c, inquilinos q
WHERE w.contexto = 'REAL_ESTATE' AND cat.nombre = 'Alquiler Mensual' AND cat.contexto = 'REAL_ESTATE'
  AND i.referencia = 'LAS-VILLAS-GAR-ELI' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-ELI-GAR' AND q.contexto = 'REAL_ESTATE'
  AND c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, inmueble_id, contrato_id, ocr_procesado)
SELECT 55.00, 'INGRESO', DATE '2026-05-05', 'Alquiler mensual (2026-05) - Plaza Garaje Las Villas Plaza 31 (CARLOS)', 'REAL_ESTATE', w.id, cat.id, i.id, c.id, FALSE
FROM wallets w, categorias cat, inmuebles i, contratos c, inquilinos q
WHERE w.contexto = 'REAL_ESTATE' AND cat.nombre = 'Alquiler Mensual' AND cat.contexto = 'REAL_ESTATE'
  AND i.referencia = 'LAS-VILLAS-PLAZA-31' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-CARLOS-31' AND q.contexto = 'REAL_ESTATE'
  AND c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, inmueble_id, contrato_id, ocr_procesado)
SELECT 140.00, 'INGRESO', DATE '2026-05-05', 'Alquiler bimestral (2026-05) - Plaza Garaje La Flecha Plaza 47 (DAVID)', 'REAL_ESTATE', w.id, cat.id, i.id, c.id, FALSE
FROM wallets w, categorias cat, inmuebles i, contratos c, inquilinos q
WHERE w.contexto = 'REAL_ESTATE' AND cat.nombre = 'Alquiler Mensual' AND cat.contexto = 'REAL_ESTATE'
  AND i.referencia = 'FLECHA-PLAZA-47' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-DAVID-47' AND q.contexto = 'REAL_ESTATE'
  AND c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, inmueble_id, contrato_id, ocr_procesado)
SELECT 70.00, 'INGRESO', DATE '2026-05-05', 'Alquiler mensual (2026-05) - Plaza Garaje La Flecha Plaza 49 (JOSE)', 'REAL_ESTATE', w.id, cat.id, i.id, c.id, FALSE
FROM wallets w, categorias cat, inmuebles i, contratos c, inquilinos q
WHERE w.contexto = 'REAL_ESTATE' AND cat.nombre = 'Alquiler Mensual' AND cat.contexto = 'REAL_ESTATE'
  AND i.referencia = 'FLECHA-PLAZA-49' AND i.contexto = 'REAL_ESTATE'
  AND q.documento = 'MAY26-JOSE-49' AND q.contexto = 'REAL_ESTATE'
  AND c.inmueble_id = i.id AND c.inquilino_id = q.id AND c.contexto = 'REAL_ESTATE';

-- ============================================================================
-- 6. INGRESOS Y GASTOS DE MAYO 2026 EN HOME (+2000.00 € / -2211.21 €)
-- ============================================================================
-- Ingreso: Salarios (2000.00 €)
INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 2000.00, 'INGRESO', DATE '2026-05-05', 'Salarios Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Salarios' AND cat.contexto = 'HOME';

-- Gastos Vida Diaria (1255.70 €)
INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 803.55, 'GASTO', DATE '2026-05-05', 'Supermercados Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Supermercados' AND cat.contexto = 'HOME';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 12.60, 'GASTO', DATE '2026-05-05', 'Chino / Bazar Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Chino y Bazar' AND cat.contexto = 'HOME';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 210.00, 'GASTO', DATE '2026-05-05', 'Mobiliario Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Mobiliario' AND cat.contexto = 'HOME';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 229.55, 'GASTO', DATE '2026-05-05', 'Suplementación Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Suplementación' AND cat.contexto = 'HOME';

-- Gastos Transporte (372.60 €)
INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 349.57, 'GASTO', DATE '2026-05-05', 'Reparaciones vehículo Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Reparaciones Vehículos' AND cat.contexto = 'HOME';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 23.03, 'GASTO', DATE '2026-05-05', 'ITV Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'ITV' AND cat.contexto = 'HOME';

-- Gastos Entretenimiento (77.00 €)
INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 77.00, 'GASTO', DATE '2026-05-05', 'Conciertos y discotecas Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Conciertos y discotecas' AND cat.contexto = 'HOME';

-- Gastos Cuotas y Suscripciones (56.89 €)
INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 56.89, 'GASTO', DATE '2026-05-05', 'Amazon, Disney+, Dazn Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Suscripciones' AND cat.contexto = 'HOME';

-- Gastos Pagos Varios (449.02 €)
INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 100.00, 'GASTO', DATE '2026-05-05', 'Pagos varios - Otros (1) Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Otros Gastos Casa' AND cat.contexto = 'HOME';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 199.00, 'GASTO', DATE '2026-05-05', 'Pagos varios - Otros (2) Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Otros Gastos Casa' AND cat.contexto = 'HOME';

INSERT INTO transacciones (importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, ocr_procesado)
SELECT 150.02, 'GASTO', DATE '2026-05-05', 'Dinero Eva Mayo 2026', 'HOME', w.id, cat.id, FALSE
FROM wallets w, categorias cat WHERE w.contexto = 'HOME' AND cat.nombre = 'Dinero Eva' AND cat.contexto = 'HOME';

-- ============================================================================
-- 7. SINCRONIZACIÓN DE SECUENCIAS
-- ============================================================================
SELECT setval('categorias_id_seq', COALESCE((SELECT MAX(id) FROM categorias), 1));
SELECT setval('inmuebles_id_seq', COALESCE((SELECT MAX(id) FROM inmuebles), 1));
SELECT setval('inquilinos_id_seq', COALESCE((SELECT MAX(id) FROM inquilinos), 1));
SELECT setval('contratos_id_seq', COALESCE((SELECT MAX(id) FROM contratos), 1));
SELECT setval('transacciones_id_seq', COALESCE((SELECT MAX(id) FROM transacciones), 1));

COMMIT;