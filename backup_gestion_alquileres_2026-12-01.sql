--
-- PostgreSQL database dump
--

-- Dumped from database version 17.4
-- Dumped by pg_dump version 17.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.transacciones DROP CONSTRAINT IF EXISTS fk_transacciones_wallet;
ALTER TABLE IF EXISTS ONLY public.transacciones DROP CONSTRAINT IF EXISTS fk_transacciones_inmueble;
ALTER TABLE IF EXISTS ONLY public.transacciones DROP CONSTRAINT IF EXISTS fk_transacciones_contrato;
ALTER TABLE IF EXISTS ONLY public.transacciones DROP CONSTRAINT IF EXISTS fk_transacciones_categoria;
ALTER TABLE IF EXISTS ONLY public.contratos DROP CONSTRAINT IF EXISTS fk_contratos_inquilino;
ALTER TABLE IF EXISTS ONLY public.contratos DROP CONSTRAINT IF EXISTS fk_contratos_inmueble;
DROP INDEX IF EXISTS public.idx_wallets_contexto;
DROP INDEX IF EXISTS public.idx_transacciones_wallet_fecha;
DROP INDEX IF EXISTS public.idx_transacciones_inmueble;
DROP INDEX IF EXISTS public.idx_transacciones_contrato;
DROP INDEX IF EXISTS public.idx_transacciones_contexto;
DROP INDEX IF EXISTS public.idx_transacciones_categoria;
DROP INDEX IF EXISTS public.idx_inquilinos_documento;
DROP INDEX IF EXISTS public.idx_inquilinos_contexto;
DROP INDEX IF EXISTS public.idx_inmuebles_contexto;
DROP INDEX IF EXISTS public.idx_contratos_inquilino;
DROP INDEX IF EXISTS public.idx_contratos_inmueble;
DROP INDEX IF EXISTS public.idx_contratos_contexto;
DROP INDEX IF EXISTS public.idx_categorias_contexto;
ALTER TABLE IF EXISTS ONLY public.wallets DROP CONSTRAINT IF EXISTS wallets_pkey;
ALTER TABLE IF EXISTS ONLY public.wallets DROP CONSTRAINT IF EXISTS uq_wallets_id_contexto;
ALTER TABLE IF EXISTS ONLY public.inquilinos DROP CONSTRAINT IF EXISTS uq_inquilinos_id_contexto;
ALTER TABLE IF EXISTS ONLY public.inquilinos DROP CONSTRAINT IF EXISTS uq_inquilinos_documento_contexto;
ALTER TABLE IF EXISTS ONLY public.inmuebles DROP CONSTRAINT IF EXISTS uq_inmuebles_id_contexto;
ALTER TABLE IF EXISTS ONLY public.contratos DROP CONSTRAINT IF EXISTS uq_contratos_id_contexto;
ALTER TABLE IF EXISTS ONLY public.categorias DROP CONSTRAINT IF EXISTS uq_categorias_nombre_contexto;
ALTER TABLE IF EXISTS ONLY public.categorias DROP CONSTRAINT IF EXISTS uq_categorias_id_contexto;
ALTER TABLE IF EXISTS ONLY public.transacciones DROP CONSTRAINT IF EXISTS transacciones_pkey;
ALTER TABLE IF EXISTS ONLY public.inquilinos DROP CONSTRAINT IF EXISTS inquilinos_pkey;
ALTER TABLE IF EXISTS ONLY public.inmuebles DROP CONSTRAINT IF EXISTS inmuebles_pkey;
ALTER TABLE IF EXISTS ONLY public.contratos DROP CONSTRAINT IF EXISTS contratos_pkey;
ALTER TABLE IF EXISTS ONLY public.configuracion_seguridad DROP CONSTRAINT IF EXISTS configuracion_seguridad_pkey;
ALTER TABLE IF EXISTS ONLY public.categorias DROP CONSTRAINT IF EXISTS categorias_pkey;
ALTER TABLE IF EXISTS public.wallets ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.transacciones ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.inquilinos ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.inmuebles ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.contratos ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.categorias ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.wallets_id_seq;
DROP TABLE IF EXISTS public.wallets;
DROP SEQUENCE IF EXISTS public.transacciones_id_seq;
DROP TABLE IF EXISTS public.transacciones;
DROP SEQUENCE IF EXISTS public.inquilinos_id_seq;
DROP TABLE IF EXISTS public.inquilinos;
DROP SEQUENCE IF EXISTS public.inmuebles_id_seq;
DROP TABLE IF EXISTS public.inmuebles;
DROP SEQUENCE IF EXISTS public.contratos_id_seq;
DROP TABLE IF EXISTS public.contratos;
DROP TABLE IF EXISTS public.configuracion_seguridad;
DROP SEQUENCE IF EXISTS public.categorias_id_seq;
DROP TABLE IF EXISTS public.categorias;
-- *not* dropping schema, since initdb creates it
--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: categorias; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categorias (
    id bigint NOT NULL,
    nombre character varying(120) NOT NULL,
    contexto character varying(20) NOT NULL,
    CONSTRAINT categorias_contexto_check CHECK (((contexto)::text = ANY ((ARRAY['REAL_ESTATE'::character varying, 'HOME'::character varying, 'PERSONAL'::character varying])::text[])))
);


ALTER TABLE public.categorias OWNER TO postgres;

--
-- Name: categorias_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categorias_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categorias_id_seq OWNER TO postgres;

--
-- Name: categorias_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categorias_id_seq OWNED BY public.categorias.id;


--
-- Name: configuracion_seguridad; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.configuracion_seguridad (
    clave character varying(50) NOT NULL,
    valor character varying(255) NOT NULL,
    actualizado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.configuracion_seguridad OWNER TO postgres;

--
-- Name: contratos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.contratos (
    id bigint NOT NULL,
    inmueble_id bigint NOT NULL,
    inquilino_id bigint NOT NULL,
    fecha_inicio date NOT NULL,
    fecha_fin date,
    importe_mensual numeric(14,2) NOT NULL,
    fianza numeric(14,2) DEFAULT 0 NOT NULL,
    contexto character varying(20) NOT NULL,
    periodicidad character varying(20) DEFAULT 'MENSUAL'::character varying NOT NULL,
    CONSTRAINT ck_contratos_fechas CHECK (((fecha_fin IS NULL) OR (fecha_fin >= fecha_inicio))),
    CONSTRAINT contratos_contexto_check CHECK (((contexto)::text = ANY ((ARRAY['REAL_ESTATE'::character varying, 'HOME'::character varying, 'PERSONAL'::character varying])::text[]))),
    CONSTRAINT contratos_fianza_check CHECK ((fianza >= (0)::numeric)),
    CONSTRAINT contratos_importe_mensual_check CHECK ((importe_mensual > (0)::numeric)),
    CONSTRAINT contratos_periodicidad_check CHECK (((periodicidad)::text = ANY ((ARRAY['MENSUAL'::character varying, 'BIMESTRAL'::character varying])::text[])))
);


ALTER TABLE public.contratos OWNER TO postgres;

--
-- Name: contratos_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.contratos_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.contratos_id_seq OWNER TO postgres;

--
-- Name: contratos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.contratos_id_seq OWNED BY public.contratos.id;


--
-- Name: inmuebles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inmuebles (
    id bigint NOT NULL,
    tipo character varying(20) NOT NULL,
    direccion character varying(250) NOT NULL,
    referencia character varying(50),
    metros integer,
    contexto character varying(20) NOT NULL,
    CONSTRAINT inmuebles_contexto_check CHECK (((contexto)::text = ANY ((ARRAY['REAL_ESTATE'::character varying, 'HOME'::character varying, 'PERSONAL'::character varying])::text[]))),
    CONSTRAINT inmuebles_tipo_check CHECK (((tipo)::text = ANY ((ARRAY['CHALET'::character varying, 'PISO'::character varying, 'LOCAL'::character varying, 'GARAJE'::character varying])::text[])))
);


ALTER TABLE public.inmuebles OWNER TO postgres;

--
-- Name: inmuebles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.inmuebles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inmuebles_id_seq OWNER TO postgres;

--
-- Name: inmuebles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.inmuebles_id_seq OWNED BY public.inmuebles.id;


--
-- Name: inquilinos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inquilinos (
    id bigint NOT NULL,
    nombre character varying(150) NOT NULL,
    email character varying(150),
    telefono character varying(30),
    documento character varying(30),
    contexto character varying(20) NOT NULL,
    CONSTRAINT inquilinos_contexto_check CHECK (((contexto)::text = ANY ((ARRAY['REAL_ESTATE'::character varying, 'HOME'::character varying, 'PERSONAL'::character varying])::text[])))
);


ALTER TABLE public.inquilinos OWNER TO postgres;

--
-- Name: inquilinos_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.inquilinos_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inquilinos_id_seq OWNER TO postgres;

--
-- Name: inquilinos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.inquilinos_id_seq OWNED BY public.inquilinos.id;


--
-- Name: transacciones; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.transacciones (
    id bigint NOT NULL,
    importe numeric(14,2) NOT NULL,
    tipo character varying(10) NOT NULL,
    fecha date NOT NULL,
    descripcion character varying(500),
    contexto character varying(20) NOT NULL,
    wallet_id bigint NOT NULL,
    categoria_id bigint NOT NULL,
    inmueble_id bigint,
    contrato_id bigint,
    url_comprobante character varying(1000),
    ocr_procesado boolean DEFAULT false NOT NULL,
    traspaso_par_id bigint,
    CONSTRAINT transacciones_contexto_check CHECK (((contexto)::text = ANY ((ARRAY['REAL_ESTATE'::character varying, 'HOME'::character varying, 'PERSONAL'::character varying])::text[]))),
    CONSTRAINT transacciones_importe_check CHECK ((importe > (0)::numeric)),
    CONSTRAINT transacciones_tipo_check CHECK (((tipo)::text = ANY ((ARRAY['INGRESO'::character varying, 'GASTO'::character varying])::text[])))
);


ALTER TABLE public.transacciones OWNER TO postgres;

--
-- Name: transacciones_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.transacciones_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.transacciones_id_seq OWNER TO postgres;

--
-- Name: transacciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.transacciones_id_seq OWNED BY public.transacciones.id;


--
-- Name: wallets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallets (
    id bigint NOT NULL,
    nombre character varying(120) NOT NULL,
    contexto character varying(20) NOT NULL,
    CONSTRAINT wallets_contexto_check CHECK (((contexto)::text = ANY ((ARRAY['REAL_ESTATE'::character varying, 'HOME'::character varying, 'PERSONAL'::character varying])::text[])))
);


ALTER TABLE public.wallets OWNER TO postgres;

--
-- Name: wallets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.wallets_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.wallets_id_seq OWNER TO postgres;

--
-- Name: wallets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.wallets_id_seq OWNED BY public.wallets.id;


--
-- Name: categorias id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categorias ALTER COLUMN id SET DEFAULT nextval('public.categorias_id_seq'::regclass);


--
-- Name: contratos id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contratos ALTER COLUMN id SET DEFAULT nextval('public.contratos_id_seq'::regclass);


--
-- Name: inmuebles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inmuebles ALTER COLUMN id SET DEFAULT nextval('public.inmuebles_id_seq'::regclass);


--
-- Name: inquilinos id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inquilinos ALTER COLUMN id SET DEFAULT nextval('public.inquilinos_id_seq'::regclass);


--
-- Name: transacciones id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transacciones ALTER COLUMN id SET DEFAULT nextval('public.transacciones_id_seq'::regclass);


--
-- Name: wallets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets ALTER COLUMN id SET DEFAULT nextval('public.wallets_id_seq'::regclass);


--
-- Data for Name: categorias; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categorias (id, nombre, contexto) FROM stdin;
1	Alquiler Mensual	REAL_ESTATE
2	IBI	REAL_ESTATE
3	Comunidad	REAL_ESTATE
4	Seguro	REAL_ESTATE
5	Reparaciones	REAL_ESTATE
6	Suministros	REAL_ESTATE
7	Traspaso Interno	REAL_ESTATE
8	Supermercado	HOME
9	Suministros	HOME
10	Seguro	HOME
11	Reparaciones	HOME
12	Ocio	HOME
13	Traspaso Interno	HOME
14	Nómina / Ingresos	PERSONAL
15	Supermercado	PERSONAL
16	Ocio	PERSONAL
17	Suministros	PERSONAL
18	Traspaso Interno	PERSONAL
20	Salarios	HOME
21	Supermercados	HOME
22	Chino y Bazar	HOME
23	Mobiliario	HOME
24	Suplementación	HOME
25	Reparaciones Vehículos	HOME
26	ITV	HOME
27	Conciertos y discotecas	HOME
28	Suscripciones	HOME
29	Dinero Eva	HOME
30	Dinero Eva otros	HOME
31	Otros Gastos Casa	HOME
76	Seguro Vehículos	HOME
77	Medicamentos y Farmacia	HOME
78	Restaurantes	HOME
80	Otras obligaciones	HOME
86	Combustible	HOME
103	Intereses y Dividendos	REAL_ESTATE
104	Hipoteca	REAL_ESTATE
115	Aparcamiento	HOME
118	Juguetes y Niños	HOME
120	Ropa	HOME
130	Gastos Garaje	REAL_ESTATE
141	Beneficencia	HOME
145	Inversiones	HOME
146	Ahorro	HOME
147	Comunidad 	HOME
149	Suministros Cobrados	REAL_ESTATE
150	Rendimientos y Otros	REAL_ESTATE
152	Comunidad e IBI	REAL_ESTATE
154	Seguros	REAL_ESTATE
155	Reparaciones y Mantenimiento	REAL_ESTATE
156	Otros Gastos Inmueble	REAL_ESTATE
158	Otros Ingresos Casa	HOME
159	Supermercados y Alimentación	HOME
160	Vivienda y Suministros	HOME
161	Transporte y Vehículos	HOME
162	Salud y Cuidado	HOME
163	Ocio y Restauración	HOME
164	Suscripciones y Cuotas	HOME
165	Personal y Ropa	HOME
166	Pagos Varios / Eva	HOME
\.


--
-- Data for Name: configuracion_seguridad; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.configuracion_seguridad (clave, valor, actualizado_en) FROM stdin;
APP_PASSWORD	$2a$10$ALau.TUKnnNJUs0xMkTtcu1gwrzjV2byZuewi1BZYpfuzKIHUAS7i	2026-11-19 10:57:18.626878
\.


--
-- Data for Name: contratos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contratos (id, inmueble_id, inquilino_id, fecha_inicio, fecha_fin, importe_mensual, fianza, contexto, periodicidad) FROM stdin;
1	1	1	2026-05-01	\N	500.00	500.00	REAL_ESTATE	MENSUAL
2	2	2	2026-05-01	\N	120.00	120.00	REAL_ESTATE	MENSUAL
3	3	3	2026-05-01	\N	55.00	55.00	REAL_ESTATE	MENSUAL
5	5	5	2026-05-01	\N	70.00	70.00	REAL_ESTATE	MENSUAL
4	4	4	2026-05-01	\N	140.00	70.00	REAL_ESTATE	BIMESTRAL
8	7	8	2026-09-01	\N	500.00	500.00	REAL_ESTATE	MENSUAL
10	6	10	2026-09-01	\N	330.00	330.00	REAL_ESTATE	MENSUAL
11	6	11	2026-09-01	\N	300.00	300.00	REAL_ESTATE	MENSUAL
12	6	12	2026-10-01	\N	400.00	400.00	REAL_ESTATE	MENSUAL
6	7	6	2026-09-01	\N	440.00	420.00	REAL_ESTATE	MENSUAL
7	7	7	2026-09-01	2026-10-14	350.00	350.00	REAL_ESTATE	MENSUAL
9	7	9	2026-09-01	2026-10-31	300.00	300.00	REAL_ESTATE	MENSUAL
13	7	13	2026-11-01	\N	410.00	410.00	REAL_ESTATE	MENSUAL
\.


--
-- Data for Name: inmuebles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inmuebles (id, tipo, direccion, referencia, metros, contexto) FROM stdin;
1	PISO	Piso Las Villas	LAS-VILLAS-PISO	90	REAL_ESTATE
2	GARAJE	Plaza Garaje Las Villas (Elisa)	LAS-VILLAS-GAR-ELI	15	REAL_ESTATE
3	GARAJE	Plaza Garaje Las Villas, Plaza 31	LAS-VILLAS-PLAZA-31	15	REAL_ESTATE
4	GARAJE	Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 47	FLECHA-PLAZA-47	20	REAL_ESTATE
5	GARAJE	Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49	FLECHA-PLAZA-49	20	REAL_ESTATE
6	PISO	Piso Covadonga	COVADONGA	\N	REAL_ESTATE
7	PISO	Piso Villanubla	VILLANUBLA	\N	REAL_ESTATE
\.


--
-- Data for Name: inquilinos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inquilinos (id, nombre, email, telefono, documento, contexto) FROM stdin;
1	Elisa (Piso Las Villas)	\N	\N	MAY26-ELI-PISO	REAL_ESTATE
2	Elisa (Garaje Las Villas)	\N	\N	MAY26-ELI-GAR	REAL_ESTATE
3	Carlos del Conde Fernández	\N	\N	MAY26-CARLOS-31	REAL_ESTATE
4	David Paellas (Mª Aránzazu Álvarez)	\N	\N	MAY26-DAVID-47	REAL_ESTATE
5	José (Marta Isabel)	\N	\N	MAY26-JOSE-49	REAL_ESTATE
6	Inquilino Villanubla HAB 1 Santiago	\N	\N	SEP26-VIL-HAB1	REAL_ESTATE
7	Inquilino Villanubla HAB 2 Anastasia	\N	\N	SEP26-VIL-HAB2	REAL_ESTATE
8	Inquilino Villanubla HAB 3 Ali	\N	\N	SEP26-VIL-HAB3	REAL_ESTATE
9	Inquilino Villanubla HAB 4 Samu	\N	\N	SEP26-VIL-HAB4	REAL_ESTATE
10	Inquilino Covadonga HAB 1 Karem	\N	\N	SEP26-COV-HAB1	REAL_ESTATE
11	Inquilino Covadonga HAB 3 Luis	\N	\N	SEP26-COV-HAB3	REAL_ESTATE
12	Inquilino Covadonga HAB 2 Cristina	\N	\N	OCT26-COV-HAB2	REAL_ESTATE
13	Inquilino Villanubla HAB 4	\N	\N	NOV26-VIL-HAB4	REAL_ESTATE
\.


--
-- Data for Name: transacciones; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.transacciones (id, importe, tipo, fecha, descripcion, contexto, wallet_id, categoria_id, inmueble_id, contrato_id, url_comprobante, ocr_procesado, traspaso_par_id) FROM stdin;
2	500.00	INGRESO	2026-05-01	Alquiler mensual (2026-05) - Elisa (Piso Las Villas) (Piso Las Villas)	REAL_ESTATE	1	1	1	1	\N	f	\N
3	120.00	INGRESO	2026-05-01	Alquiler mensual (2026-05) - Elisa (Garaje Las Villas) (Plaza Garaje Las Villas (Elisa))	REAL_ESTATE	1	1	2	2	\N	f	\N
4	55.00	INGRESO	2026-05-01	Alquiler mensual (2026-05) - Carlos del Conde Fernández (Plaza Garaje Las Villas, Plaza 31)	REAL_ESTATE	1	1	3	3	\N	f	\N
5	140.00	INGRESO	2026-05-01	Alquiler mensual (2026-05) - David Paellas (Mª Aránzazu Álvarez) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 47)	REAL_ESTATE	1	1	4	4	\N	f	\N
6	70.00	INGRESO	2026-05-01	Alquiler mensual (2026-05) - José (Marta Isabel) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49)	REAL_ESTATE	1	1	5	5	\N	f	\N
7	2000.00	INGRESO	2026-05-01	Salarios Mayo 2026	HOME	2	20	\N	\N	\N	f	\N
8	803.55	GASTO	2026-05-01	Supermercados Mayo 2026	HOME	2	21	\N	\N	\N	f	\N
9	12.60	GASTO	2026-05-01	Chino / Bazar Mayo 2026	HOME	2	22	\N	\N	\N	f	\N
10	210.00	GASTO	2026-05-01	Mobiliario Mayo 2026	HOME	2	23	\N	\N	\N	f	\N
11	229.55	GASTO	2026-05-01	Suplementación Mayo 2026	HOME	2	24	\N	\N	\N	f	\N
12	349.57	GASTO	2026-05-01	Reparaciones vehículo Mayo 2026	HOME	2	25	\N	\N	\N	f	\N
13	23.03	GASTO	2026-05-01	ITV Mayo 2026	HOME	2	26	\N	\N	\N	f	\N
14	77.00	GASTO	2026-05-01	Conciertos y discotecas Mayo 2026	HOME	2	27	\N	\N	\N	f	\N
15	56.89	GASTO	2026-05-01	Amazon, Disney+, Dazn Mayo 2026	HOME	2	28	\N	\N	\N	f	\N
16	100.00	GASTO	2026-05-01	Pagos varios - Otros (1) Mayo 2026	HOME	2	31	\N	\N	\N	f	\N
17	199.00	GASTO	2026-05-01	Pagos varios - Otros (2) Mayo 2026	HOME	2	31	\N	\N	\N	f	\N
18	150.02	GASTO	2026-05-01	Dinero Eva Mayo 2026	HOME	2	29	\N	\N	\N	f	\N
19	500.00	INGRESO	2026-06-01	Alquiler mensual (2026-06) - Elisa (Piso Las Villas) (Piso Las Villas)	REAL_ESTATE	1	1	1	1	\N	f	\N
20	120.00	INGRESO	2026-06-01	Alquiler mensual (2026-06) - Elisa (Garaje Las Villas) (Plaza Garaje Las Villas (Elisa))	REAL_ESTATE	1	1	2	2	\N	f	\N
21	55.00	INGRESO	2026-06-01	Alquiler mensual (2026-06) - Carlos del Conde Fernández (Plaza Garaje Las Villas, Plaza 31)	REAL_ESTATE	1	1	3	3	\N	f	\N
22	70.00	INGRESO	2026-06-01	Alquiler mensual (2026-06) - José (Marta Isabel) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49)	REAL_ESTATE	1	1	5	5	\N	f	\N
23	1014.00	INGRESO	2026-06-01	Salarios Junio 2026	HOME	2	20	\N	\N	\N	f	\N
24	1566.87	GASTO	2026-06-01	Supermercados Junio 2026	HOME	2	21	\N	\N	\N	f	\N
25	38.80	GASTO	2026-06-01	Chino / Bazar Junio 2026	HOME	2	22	\N	\N	\N	f	\N
26	237.00	GASTO	2026-06-01	Mobiliario Junio 2026	HOME	2	23	\N	\N	\N	f	\N
27	749.58	GASTO	2026-06-01	Seguro vehículo Junio 2026	HOME	2	76	\N	\N	\N	f	\N
28	13.95	GASTO	2026-06-01	Medicamentos sin receta Junio 2026	HOME	2	77	\N	\N	\N	f	\N
29	32.00	GASTO	2026-06-01	Restaurantes Junio 2026	HOME	2	78	\N	\N	\N	f	\N
30	55.47	GASTO	2026-06-01	Amazon, Disney+, Dazn Junio 2026	HOME	2	28	\N	\N	\N	f	\N
31	2.32	GASTO	2026-06-01	Otras obligaciones Junio 2026	HOME	2	80	\N	\N	\N	f	\N
32	35.00	GASTO	2026-06-01	Pagos varios - Otros (1) Junio 2026	HOME	2	31	\N	\N	\N	f	\N
33	140.00	GASTO	2026-06-01	Pagos varios - Otros (2) Junio 2026	HOME	2	31	\N	\N	\N	f	\N
34	158.75	GASTO	2026-06-01	Dinero Eva Junio 2026	HOME	2	29	\N	\N	\N	f	\N
35	89.90	GASTO	2026-06-01	Pagos varios - Otros (3) Junio 2026	HOME	2	31	\N	\N	\N	f	\N
36	500.00	INGRESO	2026-07-01	Alquiler mensual (2026-07) - Elisa (Piso Las Villas) (Piso Las Villas)	REAL_ESTATE	1	1	1	1	\N	f	\N
37	120.00	INGRESO	2026-07-01	Alquiler mensual (2026-07) - Elisa (Garaje Las Villas) (Plaza Garaje Las Villas (Elisa))	REAL_ESTATE	1	1	2	2	\N	f	\N
38	55.00	INGRESO	2026-07-01	Alquiler mensual (2026-07) - Carlos del Conde Fernández (Plaza Garaje Las Villas, Plaza 31)	REAL_ESTATE	1	1	3	3	\N	f	\N
39	140.00	INGRESO	2026-07-01	Alquiler bimestral (2026-07) - David Paellas (Mª Aránzazu Álvarez) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 47)	REAL_ESTATE	1	1	4	4	\N	f	\N
40	70.00	INGRESO	2026-07-01	Alquiler mensual (2026-07) - José (Marta Isabel) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49)	REAL_ESTATE	1	1	5	5	\N	f	\N
41	1189.00	INGRESO	2026-07-01	Salarios Julio 2026	HOME	2	20	\N	\N	\N	f	\N
42	919.12	GASTO	2026-07-01	Supermercados Julio 2026	HOME	2	21	\N	\N	\N	f	\N
43	46.28	GASTO	2026-07-01	Chino / Bazar Julio 2026	HOME	2	22	\N	\N	\N	f	\N
44	243.42	GASTO	2026-07-01	Mobiliario Julio 2026	HOME	2	23	\N	\N	\N	f	\N
45	194.36	GASTO	2026-07-01	Combustible Julio 2026	HOME	2	86	\N	\N	\N	f	\N
46	807.00	GASTO	2026-07-01	Reparaciones vehículo Julio 2026	HOME	2	25	\N	\N	\N	f	\N
47	60.51	GASTO	2026-07-01	ITV Julio 2026	HOME	2	26	\N	\N	\N	f	\N
48	73.60	GASTO	2026-07-01	Restaurantes Julio 2026	HOME	2	78	\N	\N	\N	f	\N
49	45.31	GASTO	2026-07-01	Amazon, Disney+, Dazn Julio 2026	HOME	2	28	\N	\N	\N	f	\N
50	701.80	GASTO	2026-07-01	Pagos varios - Otros (1) Julio 2026	HOME	2	31	\N	\N	\N	f	\N
51	116.20	GASTO	2026-07-01	Pagos varios - Otros (2) Julio 2026	HOME	2	31	\N	\N	\N	f	\N
52	500.00	INGRESO	2026-08-01	Alquiler mensual (2026-08) - Elisa (Piso Las Villas) (Piso Las Villas)	REAL_ESTATE	1	1	1	1	\N	f	\N
53	120.00	INGRESO	2026-08-01	Alquiler mensual (2026-08) - Elisa (Garaje Las Villas) (Plaza Garaje Las Villas (Elisa))	REAL_ESTATE	1	1	2	2	\N	f	\N
54	55.00	INGRESO	2026-08-01	Alquiler mensual (2026-08) - Carlos del Conde Fernández (Plaza Garaje Las Villas, Plaza 31)	REAL_ESTATE	1	1	3	3	\N	f	\N
55	70.00	INGRESO	2026-08-01	Alquiler mensual (2026-08) - José (Marta Isabel) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49)	REAL_ESTATE	1	1	5	5	\N	f	\N
56	316.46	GASTO	2026-08-01	Seguros Vida Covadonga Agosto 2026	REAL_ESTATE	1	4	6	\N	\N	f	\N
57	34.50	GASTO	2026-08-01	Resto Suministros Covadonga Agosto 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
58	1000.00	INGRESO	2026-08-01	Salarios Agosto 2026	HOME	2	20	\N	\N	\N	f	\N
59	797.18	GASTO	2026-08-01	Supermercados Agosto 2026	HOME	2	21	\N	\N	\N	f	\N
60	23.55	GASTO	2026-08-01	Chino / Bazar Agosto 2026	HOME	2	22	\N	\N	\N	f	\N
61	2247.86	GASTO	2026-08-01	Mobiliario Agosto 2026	HOME	2	23	\N	\N	\N	f	\N
62	128.42	GASTO	2026-08-01	Combustible Agosto 2026	HOME	2	86	\N	\N	\N	f	\N
63	196.95	GASTO	2026-08-01	Restaurantes Agosto 2026	HOME	2	78	\N	\N	\N	f	\N
64	16.99	GASTO	2026-08-01	Spotify Agosto 2026	HOME	2	28	\N	\N	\N	f	\N
65	500.00	INGRESO	2026-09-01	Alquiler mensual (2026-09) - Elisa (Piso Las Villas) (Piso Las Villas)	REAL_ESTATE	1	1	1	1	\N	f	\N
66	120.00	INGRESO	2026-09-01	Alquiler mensual (2026-09) - Elisa (Garaje Las Villas) (Plaza Garaje Las Villas (Elisa))	REAL_ESTATE	1	1	2	2	\N	f	\N
67	55.00	INGRESO	2026-09-01	Alquiler mensual (2026-09) - Carlos del Conde Fernández (Plaza Garaje Las Villas, Plaza 31)	REAL_ESTATE	1	1	3	3	\N	f	\N
68	140.00	INGRESO	2026-09-01	Alquiler mensual (2026-09) - David Paellas (Mª Aránzazu Álvarez) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 47)	REAL_ESTATE	1	1	4	4	\N	f	\N
69	70.00	INGRESO	2026-09-01	Alquiler mensual (2026-09) - José (Marta Isabel) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49)	REAL_ESTATE	1	1	5	5	\N	f	\N
70	420.00	INGRESO	2026-09-01	Alquiler piso (VILLANUBLA) HAB 1 (2026-09)	REAL_ESTATE	1	1	7	6	\N	f	\N
71	350.00	INGRESO	2026-09-01	Alquiler piso (VILLANUBLA) HAB 2 (2026-09)	REAL_ESTATE	1	1	7	7	\N	f	\N
72	500.00	INGRESO	2026-09-01	Alquiler piso (VILLANUBLA) HAB 3 (2026-09)	REAL_ESTATE	1	1	7	8	\N	f	\N
73	300.00	INGRESO	2026-09-01	Alquiler piso (VILLANUBLA) HAB 4 (2026-09)	REAL_ESTATE	1	1	7	9	\N	f	\N
74	330.00	INGRESO	2026-09-01	Alquiler piso (COVADONGA) HAB 1 (2026-09)	REAL_ESTATE	1	1	6	10	\N	f	\N
75	300.00	INGRESO	2026-09-01	Alquiler piso (COVADONGA) HAB 3 (2026-09)	REAL_ESTATE	1	1	6	11	\N	f	\N
76	27.80	INGRESO	2026-09-01	Intereses y dividendos Septiembre 2026	REAL_ESTATE	1	103	\N	\N	\N	f	\N
77	580.68	GASTO	2026-09-01	Hipoteca Villanubla Septiembre 2026	REAL_ESTATE	1	104	7	\N	\N	f	\N
78	13.83	GASTO	2026-09-01	Luz Villanubla Septiembre 2026	REAL_ESTATE	1	6	7	\N	\N	f	\N
79	45.05	GASTO	2026-09-01	Seguros Vida Covadonga Septiembre 2026	REAL_ESTATE	1	4	6	\N	\N	f	\N
80	1034.00	GASTO	2026-09-01	Reparaciones Covadonga Septiembre 2026	REAL_ESTATE	1	5	6	\N	\N	f	\N
81	12.51	GASTO	2026-09-01	Luz Covadonga Septiembre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
82	36.40	GASTO	2026-09-01	Comunidad, IBI, basuras Covadonga Septiembre 2026	REAL_ESTATE	1	3	6	\N	\N	f	\N
83	0.97	GASTO	2026-09-01	Resto Suministros Covadonga Septiembre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
84	1350.00	INGRESO	2026-09-01	Salarios Septiembre 2026	HOME	2	20	\N	\N	\N	f	\N
85	874.16	GASTO	2026-09-01	Supermercados Septiembre 2026	HOME	2	21	\N	\N	\N	f	\N
86	63.86	GASTO	2026-09-01	Chino / Bazar Septiembre 2026	HOME	2	22	\N	\N	\N	f	\N
87	359.10	GASTO	2026-09-01	Mobiliario Septiembre 2026	HOME	2	23	\N	\N	\N	f	\N
88	78.92	GASTO	2026-09-01	Combustible Septiembre 2026	HOME	2	86	\N	\N	\N	f	\N
89	287.33	GASTO	2026-09-01	Reparaciones vehículo Septiembre 2026	HOME	2	25	\N	\N	\N	f	\N
90	5.60	GASTO	2026-09-01	Aparcamiento Septiembre 2026	HOME	2	115	\N	\N	\N	f	\N
91	406.50	GASTO	2026-09-01	Conciertos y discotecas Septiembre 2026	HOME	2	27	\N	\N	\N	f	\N
92	55.50	GASTO	2026-09-01	Restaurantes Septiembre 2026	HOME	2	78	\N	\N	\N	f	\N
93	85.00	GASTO	2026-09-01	Juguetes y otros artículos para los niños Septiembre 2026	HOME	2	118	\N	\N	\N	f	\N
94	16.99	GASTO	2026-09-01	Spotify Septiembre 2026	HOME	2	28	\N	\N	\N	f	\N
95	33.95	GASTO	2026-09-01	Ropa Septiembre 2026	HOME	2	120	\N	\N	\N	f	\N
96	1300.00	GASTO	2026-09-01	Pagos varios - Otros (1) Septiembre 2026	HOME	2	31	\N	\N	\N	f	\N
97	55.00	GASTO	2026-09-01	Pagos varios - Otros (2) Septiembre 2026	HOME	2	31	\N	\N	\N	f	\N
98	500.00	GASTO	2026-09-01	Dinero Eva Septiembre 2026	HOME	2	29	\N	\N	\N	f	\N
99	500.00	INGRESO	2026-10-01	Alquiler mensual (2026-10) - Elisa (Piso Las Villas) (Piso Las Villas)	REAL_ESTATE	1	1	1	1	\N	f	\N
100	120.00	INGRESO	2026-10-01	Alquiler mensual (2026-10) - Elisa (Garaje Las Villas) (Plaza Garaje Las Villas (Elisa))	REAL_ESTATE	1	1	2	2	\N	f	\N
101	55.00	INGRESO	2026-10-01	Alquiler mensual (2026-10) - Carlos del Conde Fernández (Plaza Garaje Las Villas, Plaza 31)	REAL_ESTATE	1	1	3	3	\N	f	\N
102	70.00	INGRESO	2026-10-01	Alquiler mensual (2026-10) - José (Marta Isabel) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49)	REAL_ESTATE	1	1	5	5	\N	f	\N
103	440.00	INGRESO	2026-10-01	Alquiler piso (VILLANUBLA) HAB 1 (2026-10)	REAL_ESTATE	1	1	7	6	\N	f	\N
104	250.00	INGRESO	2026-10-01	Alquiler piso (VILLANUBLA) HAB 2 (2026-10)	REAL_ESTATE	1	1	7	7	\N	f	\N
105	500.00	INGRESO	2026-10-01	Alquiler piso (VILLANUBLA) HAB 3 (2026-10)	REAL_ESTATE	1	1	7	8	\N	f	\N
106	300.00	INGRESO	2026-10-01	Alquiler piso (VILLANUBLA) HAB 4 (2026-10)	REAL_ESTATE	1	1	7	9	\N	f	\N
107	330.00	INGRESO	2026-10-01	Alquiler piso (COVADONGA) HAB 1 (2026-10)	REAL_ESTATE	1	1	6	10	\N	f	\N
108	400.00	INGRESO	2026-10-01	Alquiler piso (COVADONGA) HAB 2 (2026-10)	REAL_ESTATE	1	1	6	12	\N	f	\N
109	300.00	INGRESO	2026-10-01	Alquiler piso (COVADONGA) HAB 3 (2026-10)	REAL_ESTATE	1	1	6	11	\N	f	\N
110	74.80	INGRESO	2026-10-01	Ingresos suministro piso COVADONGA Octubre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
111	580.68	GASTO	2026-10-01	Hipoteca Villanubla Octubre 2026	REAL_ESTATE	1	104	7	\N	\N	f	\N
112	15.47	GASTO	2026-10-01	Seguros Vida Villanubla Octubre 2026	REAL_ESTATE	1	4	7	\N	\N	f	\N
113	43.64	GASTO	2026-10-01	Seguro Casa Villanubla Octubre 2026	REAL_ESTATE	1	4	7	\N	\N	f	\N
114	64.18	GASTO	2026-10-01	Luz Villanubla Octubre 2026	REAL_ESTATE	1	6	7	\N	\N	f	\N
115	565.12	GASTO	2026-10-01	Hipoteca Covadonga Octubre 2026	REAL_ESTATE	1	104	6	\N	\N	f	\N
116	45.05	GASTO	2026-10-01	Seguros Vida Covadonga Octubre 2026	REAL_ESTATE	1	4	6	\N	\N	f	\N
117	6.90	GASTO	2026-10-01	Reparaciones Covadonga Octubre 2026	REAL_ESTATE	1	5	6	\N	\N	f	\N
118	49.43	GASTO	2026-10-01	Luz Covadonga Octubre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
119	6.08	GASTO	2026-10-01	Agua Covadonga Octubre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
120	18.69	GASTO	2026-10-01	Gas Covadonga Octubre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
121	36.40	GASTO	2026-10-01	Comunidad, IBI, basuras Covadonga Octubre 2026	REAL_ESTATE	1	3	6	\N	\N	f	\N
122	10.00	GASTO	2026-10-01	Resto Suministros Covadonga Octubre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
123	61.31	GASTO	2026-10-01	Comunidad, IBI, basuras Las Villas Octubre 2026	REAL_ESTATE	1	3	1	\N	\N	f	\N
124	16.10	GASTO	2026-10-01	Gastos plaza garaje Las Villas (Carlos, plaza 31) Octubre 2026	REAL_ESTATE	1	130	\N	\N	\N	f	\N
125	6.09	GASTO	2026-10-01	Gastos plaza garaje La Flecha (David, plaza 47) Octubre 2026	REAL_ESTATE	1	130	4	\N	\N	f	\N
126	6.09	GASTO	2026-10-01	Gastos plaza garaje La Flecha (José, plaza 49) Octubre 2026	REAL_ESTATE	1	130	5	\N	\N	f	\N
127	1350.00	INGRESO	2026-10-01	Salarios Octubre 2026	HOME	2	20	\N	\N	\N	f	\N
129	18.90	GASTO	2026-10-01	Agua Isabela Octubre 2026	HOME	2	31	\N	\N	\N	f	\N
132	1016.14	GASTO	2026-10-01	Supermercados Octubre 2026	HOME	2	21	\N	\N	\N	f	\N
133	90.22	GASTO	2026-10-01	Chino / Bazar Octubre 2026	HOME	2	22	\N	\N	\N	f	\N
134	37.00	GASTO	2026-10-01	Mobiliario Octubre 2026	HOME	2	23	\N	\N	\N	f	\N
135	221.00	GASTO	2026-10-01	Suplementación Octubre 2026	HOME	2	24	\N	\N	\N	f	\N
136	583.51	GASTO	2026-10-01	Seguro vehículo Octubre 2026	HOME	2	76	\N	\N	\N	f	\N
137	111.40	GASTO	2026-10-01	ITV Octubre 2026	HOME	2	26	\N	\N	\N	f	\N
138	59.70	GASTO	2026-10-01	Conciertos y discotecas Octubre 2026	HOME	2	27	\N	\N	\N	f	\N
139	39.17	GASTO	2026-10-01	Restaurantes Octubre 2026	HOME	2	78	\N	\N	\N	f	\N
140	16.99	GASTO	2026-10-01	Spotify Octubre 2026	HOME	2	28	\N	\N	\N	f	\N
141	60.00	GASTO	2026-10-01	Beneficencia Octubre 2026	HOME	2	141	\N	\N	\N	f	\N
142	867.39	GASTO	2026-10-01	Ropa Octubre 2026	HOME	2	120	\N	\N	\N	f	\N
143	75.89	GASTO	2026-10-01	Pagos varios - Otros Octubre 2026	HOME	2	31	\N	\N	\N	f	\N
144	500.00	GASTO	2026-10-01	Dinero Eva Octubre 2026	HOME	2	29	\N	\N	\N	f	\N
145	3799.41	GASTO	2026-10-01	Inversiones Octubre 2026	HOME	2	145	\N	\N	\N	f	\N
147	100.00	GASTO	2026-10-30	Traspaso a Ahorro Casa (HOME): ahorro octubre	HOME	2	13	\N	\N	\N	f	148
148	100.00	INGRESO	2026-10-30	Traspaso desde Casa (HOME): ahorro octubre	HOME	4	13	\N	\N	\N	f	147
128	211.42	GASTO	2026-10-01	Luz Isabela Octubre 2026	HOME	2	9	\N	\N	\N	f	\N
130	45.47	GASTO	2026-10-01	Gas Isabela Octubre 2026	HOME	2	9	\N	\N	\N	f	\N
131	50.00	GASTO	2026-10-01	Comunidad, IBI, basuras Isabela Octubre 2026	HOME	2	147	\N	\N	\N	f	\N
149	55.00	INGRESO	2026-11-01	Alquiler piso (VILLANUBLA) HAB 4 (2026-11 - pago 55 €; resto meses 410 €)	REAL_ESTATE	1	1	7	13	\N	f	\N
150	15.47	GASTO	2026-11-01	Seguros Vida Villanubla Noviembre 2026	REAL_ESTATE	1	154	7	\N	\N	f	\N
151	43.64	GASTO	2026-11-01	Seguro Casa Villanubla Noviembre 2026	REAL_ESTATE	1	154	7	\N	\N	f	\N
152	52.50	GASTO	2026-11-01	Reparaciones Villanubla Noviembre 2026	REAL_ESTATE	1	155	7	\N	\N	f	\N
153	112.20	GASTO	2026-11-01	Luz Villanubla Noviembre 2026	REAL_ESTATE	1	6	7	\N	\N	f	\N
154	28.48	GASTO	2026-11-01	Gas Villanubla Noviembre 2026	REAL_ESTATE	1	6	7	\N	\N	f	\N
155	481.67	GASTO	2026-11-01	Hipoteca Covadonga Noviembre 2026	REAL_ESTATE	1	104	6	\N	\N	f	\N
156	45.05	GASTO	2026-11-01	Seguros Vida Covadonga Noviembre 2026	REAL_ESTATE	1	154	6	\N	\N	f	\N
157	64.40	GASTO	2026-11-01	Luz Covadonga Noviembre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
158	36.40	GASTO	2026-11-01	Comunidad, IBI, basuras Covadonga Noviembre 2026	REAL_ESTATE	1	152	6	\N	\N	f	\N
159	10.00	GASTO	2026-11-01	Resto Suministros Covadonga Noviembre 2026	REAL_ESTATE	1	6	6	\N	\N	f	\N
160	227.11	GASTO	2026-11-01	Seguro Casa Las Villas Noviembre 2026	REAL_ESTATE	1	154	1	\N	\N	f	\N
161	127.75	GASTO	2026-11-01	Comunidad, IBI, basuras Las Villas Noviembre 2026	REAL_ESTATE	1	152	1	\N	\N	f	\N
162	16.10	GASTO	2026-11-01	Gastos plaza garaje Las Villas (Carlos, plaza 31) Noviembre 2026	REAL_ESTATE	1	156	\N	\N	\N	f	\N
163	6.09	GASTO	2026-11-01	Gastos plaza garaje La Flecha (David, plaza 47) Noviembre 2026	REAL_ESTATE	1	156	4	\N	\N	f	\N
164	6.09	GASTO	2026-11-01	Gastos plaza garaje La Flecha (José, plaza 49) Noviembre 2026	REAL_ESTATE	1	156	5	\N	\N	f	\N
165	89.02	GASTO	2026-11-01	Luz Isabela Noviembre 2026	HOME	2	160	\N	\N	\N	f	\N
166	35.79	GASTO	2026-11-01	Gas Isabela Noviembre 2026	HOME	2	160	\N	\N	\N	f	\N
167	45.00	GASTO	2026-11-01	Teléfono Isabela Noviembre 2026	HOME	2	160	\N	\N	\N	f	\N
168	50.00	GASTO	2026-11-01	Comunidad, IBI, basuras Isabela Noviembre 2026	HOME	2	160	\N	\N	\N	f	\N
169	702.13	GASTO	2026-11-01	Supermercados Noviembre 2026	HOME	2	159	\N	\N	\N	f	\N
170	17.50	GASTO	2026-11-01	Chino / Bazar Noviembre 2026	HOME	2	160	\N	\N	\N	f	\N
171	20.98	GASTO	2026-11-01	Suplementación Noviembre 2026	HOME	2	162	\N	\N	\N	f	\N
172	67.78	GASTO	2026-11-01	Combustible Noviembre 2026	HOME	2	161	\N	\N	\N	f	\N
173	157.35	GASTO	2026-11-01	Seguro salud Noviembre 2026	HOME	2	162	\N	\N	\N	f	\N
174	53.67	GASTO	2026-11-01	Restaurantes Noviembre 2026	HOME	2	163	\N	\N	\N	f	\N
175	16.99	GASTO	2026-11-01	Spotify Noviembre 2026	HOME	2	164	\N	\N	\N	f	\N
176	14.95	GASTO	2026-11-01	Natulim Noviembre 2026	HOME	2	164	\N	\N	\N	f	\N
177	60.00	GASTO	2026-11-01	Beneficencia Noviembre 2026	HOME	2	164	\N	\N	\N	f	\N
178	11.80	GASTO	2026-11-01	Pagos varios - Otros Noviembre 2026	HOME	2	160	\N	\N	\N	f	\N
179	500.00	GASTO	2026-11-01	Dinero Eva Noviembre 2026	HOME	2	166	\N	\N	\N	f	\N
180	1350.00	INGRESO	2026-11-01	Salarios Noviembre 2026	HOME	2	20	\N	\N	\N	f	\N
181	566.44	INGRESO	2026-11-01	Alquiler mensual (2026-11) - Elisa (Piso Las Villas) (Piso Las Villas)	REAL_ESTATE	1	1	1	1	\N	f	\N
182	120.00	INGRESO	2026-11-01	Alquiler mensual (2026-11) - Elisa (Garaje Las Villas) (Plaza Garaje Las Villas (Elisa))	REAL_ESTATE	1	1	2	2	\N	f	\N
183	55.00	INGRESO	2026-11-01	Alquiler mensual (2026-11) - Carlos del Conde Fernández (Plaza Garaje Las Villas, Plaza 31)	REAL_ESTATE	1	1	3	3	\N	f	\N
184	140.00	INGRESO	2026-11-01	Alquiler bimestral (2026-11) - David Paellas (Mª Aránzazu Álvarez) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 47)	REAL_ESTATE	1	1	4	4	\N	f	\N
185	70.00	INGRESO	2026-11-01	Alquiler mensual (2026-11) - José (Marta Isabel) (Plaza Garaje La Flecha, Glorieta el Cañazo 1, Plaza 49)	REAL_ESTATE	1	1	5	5	\N	f	\N
186	440.00	INGRESO	2026-11-01	Alquiler piso (VILLANUBLA) HAB 1 (2026-11)	REAL_ESTATE	1	1	7	6	\N	f	\N
187	500.00	INGRESO	2026-11-01	Alquiler piso (VILLANUBLA) HAB 3 (2026-11)	REAL_ESTATE	1	1	7	8	\N	f	\N
188	330.00	INGRESO	2026-11-01	Alquiler piso (COVADONGA) HAB 1 (2026-11)	REAL_ESTATE	1	1	6	10	\N	f	\N
189	400.00	INGRESO	2026-11-01	Alquiler piso (COVADONGA) HAB 2 (2026-11)	REAL_ESTATE	1	1	6	12	\N	f	\N
190	300.00	INGRESO	2026-11-01	Alquiler piso (COVADONGA) HAB 3 (2026-11)	REAL_ESTATE	1	1	6	11	\N	f	\N
191	74.40	INGRESO	2026-11-01	Ingresos suministro piso COVADONGA Noviembre 2026	REAL_ESTATE	1	149	6	\N	\N	f	\N
192	72.07	INGRESO	2026-11-01	Intereses y dividendos Noviembre 2026	REAL_ESTATE	1	150	\N	\N	\N	f	\N
\.


--
-- Data for Name: wallets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallets (id, nombre, contexto) FROM stdin;
1	Cartera Inmobiliaria	REAL_ESTATE
2	Casa	HOME
3	Cuenta Principal	PERSONAL
4	Ahorro Casa	HOME
5	Ahorro Personal	PERSONAL
\.


--
-- Name: categorias_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categorias_id_seq', 185, true);


--
-- Name: contratos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.contratos_id_seq', 13, true);


--
-- Name: inmuebles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.inmuebles_id_seq', 7, true);


--
-- Name: inquilinos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.inquilinos_id_seq', 13, true);


--
-- Name: transacciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.transacciones_id_seq', 192, true);


--
-- Name: wallets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.wallets_id_seq', 5, true);


--
-- Name: categorias categorias_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT categorias_pkey PRIMARY KEY (id);


--
-- Name: configuracion_seguridad configuracion_seguridad_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.configuracion_seguridad
    ADD CONSTRAINT configuracion_seguridad_pkey PRIMARY KEY (clave);


--
-- Name: contratos contratos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contratos
    ADD CONSTRAINT contratos_pkey PRIMARY KEY (id);


--
-- Name: inmuebles inmuebles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inmuebles
    ADD CONSTRAINT inmuebles_pkey PRIMARY KEY (id);


--
-- Name: inquilinos inquilinos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inquilinos
    ADD CONSTRAINT inquilinos_pkey PRIMARY KEY (id);


--
-- Name: transacciones transacciones_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transacciones
    ADD CONSTRAINT transacciones_pkey PRIMARY KEY (id);


--
-- Name: categorias uq_categorias_id_contexto; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT uq_categorias_id_contexto UNIQUE (id, contexto);


--
-- Name: categorias uq_categorias_nombre_contexto; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categorias
    ADD CONSTRAINT uq_categorias_nombre_contexto UNIQUE (nombre, contexto);


--
-- Name: contratos uq_contratos_id_contexto; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contratos
    ADD CONSTRAINT uq_contratos_id_contexto UNIQUE (id, contexto);


--
-- Name: inmuebles uq_inmuebles_id_contexto; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inmuebles
    ADD CONSTRAINT uq_inmuebles_id_contexto UNIQUE (id, contexto);


--
-- Name: inquilinos uq_inquilinos_documento_contexto; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inquilinos
    ADD CONSTRAINT uq_inquilinos_documento_contexto UNIQUE (documento, contexto);


--
-- Name: inquilinos uq_inquilinos_id_contexto; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inquilinos
    ADD CONSTRAINT uq_inquilinos_id_contexto UNIQUE (id, contexto);


--
-- Name: wallets uq_wallets_id_contexto; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT uq_wallets_id_contexto UNIQUE (id, contexto);


--
-- Name: wallets wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_pkey PRIMARY KEY (id);


--
-- Name: idx_categorias_contexto; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_categorias_contexto ON public.categorias USING btree (contexto);


--
-- Name: idx_contratos_contexto; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_contratos_contexto ON public.contratos USING btree (contexto);


--
-- Name: idx_contratos_inmueble; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_contratos_inmueble ON public.contratos USING btree (inmueble_id);


--
-- Name: idx_contratos_inquilino; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_contratos_inquilino ON public.contratos USING btree (inquilino_id);


--
-- Name: idx_inmuebles_contexto; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_inmuebles_contexto ON public.inmuebles USING btree (contexto);


--
-- Name: idx_inquilinos_contexto; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_inquilinos_contexto ON public.inquilinos USING btree (contexto);


--
-- Name: idx_inquilinos_documento; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_inquilinos_documento ON public.inquilinos USING btree (documento) WHERE (documento IS NOT NULL);


--
-- Name: idx_transacciones_categoria; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_transacciones_categoria ON public.transacciones USING btree (categoria_id);


--
-- Name: idx_transacciones_contexto; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_transacciones_contexto ON public.transacciones USING btree (contexto);


--
-- Name: idx_transacciones_contrato; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_transacciones_contrato ON public.transacciones USING btree (contrato_id) WHERE (contrato_id IS NOT NULL);


--
-- Name: idx_transacciones_inmueble; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_transacciones_inmueble ON public.transacciones USING btree (inmueble_id) WHERE (inmueble_id IS NOT NULL);


--
-- Name: idx_transacciones_wallet_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_transacciones_wallet_fecha ON public.transacciones USING btree (wallet_id, fecha);


--
-- Name: idx_wallets_contexto; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_wallets_contexto ON public.wallets USING btree (contexto);


--
-- Name: contratos fk_contratos_inmueble; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contratos
    ADD CONSTRAINT fk_contratos_inmueble FOREIGN KEY (inmueble_id, contexto) REFERENCES public.inmuebles(id, contexto);


--
-- Name: contratos fk_contratos_inquilino; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contratos
    ADD CONSTRAINT fk_contratos_inquilino FOREIGN KEY (inquilino_id, contexto) REFERENCES public.inquilinos(id, contexto);


--
-- Name: transacciones fk_transacciones_categoria; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transacciones
    ADD CONSTRAINT fk_transacciones_categoria FOREIGN KEY (categoria_id, contexto) REFERENCES public.categorias(id, contexto);


--
-- Name: transacciones fk_transacciones_contrato; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transacciones
    ADD CONSTRAINT fk_transacciones_contrato FOREIGN KEY (contrato_id, contexto) REFERENCES public.contratos(id, contexto);


--
-- Name: transacciones fk_transacciones_inmueble; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transacciones
    ADD CONSTRAINT fk_transacciones_inmueble FOREIGN KEY (inmueble_id, contexto) REFERENCES public.inmuebles(id, contexto);


--
-- Name: transacciones fk_transacciones_wallet; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.transacciones
    ADD CONSTRAINT fk_transacciones_wallet FOREIGN KEY (wallet_id, contexto) REFERENCES public.wallets(id, contexto);


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

