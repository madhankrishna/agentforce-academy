-- Northwind Running Co. — SIMULATED sample dataset (SQLite)
-- A simplified, flattened stand-in for unified Data 360 objects so learners can practice
-- calculated-insight style SQL in the browser. Real Data 360 object/field API names differ
-- (e.g. UnifiedIndividual__dlm, ssot__SalesOrder__dlm) and Data 360 SQL is not SQLite.

CREATE TABLE unified_individual (unified_id TEXT PRIMARY KEY, first_name TEXT, last_name TEXT, email TEXT, phone TEXT, city TEXT, loyalty_tier TEXT, created_date TEXT);
INSERT INTO unified_individual VALUES
('UI-001','Priya','Sharma','priya.sharma@example.com','+919845012345','Bengaluru','Gold','2024-02-11'),
('UI-002','Rahul','Mehta','rahul.mehta@example.com','+912226540011','Mumbai','Silver','2023-07-02'),
('UI-003','Anita','Mehta','anita.mehta@example.com','+912226540011','Mumbai','None','2025-01-19'),
('UI-004','Daniel','Okafor','d.okafor@example.com','+447700900123','London','Platinum','2022-10-05'),
('UI-005','Mei','Tanaka','mei.tanaka@example.com','+81312345678','Tokyo','Gold','2023-03-28'),
('UI-006','Lucas','Ferreira','lucas.f@example.com','+5511987654321','São Paulo','None','2026-05-14'),
('UI-007','Sofia','Rossi','sofia.rossi@example.com','+393471234567','Milan','Silver','2024-11-30'),
('UI-008','Arjun','Nair','arjun.nair@example.com','+919900112233','Kochi','None','2026-09-01'),
('UI-009','Emma','Clarke','emma.clarke@example.com','+14155550142','San Francisco','Gold','2021-06-17'),
('UI-010','Omar','Haddad','omar.h@example.com','+971501234567','Dubai','Silver','2025-08-08');

CREATE TABLE product (sku TEXT PRIMARY KEY, name TEXT, category TEXT, price REAL, in_stock INTEGER);
INSERT INTO product VALUES
('SH-RUN-01','Cloudstride Road Running Shoe','Shoes',129.0,42),
('SH-TRL-02','Ridgeline Trail Shoe','Shoes',149.0,0),
('JK-TRL-01','Stormshell Trail Jacket','Apparel',179.0,15),
('JK-WND-02','Featherlite Wind Jacket','Apparel',99.0,8),
('AC-SOC-01','Merino Run Socks (3-pack)','Accessories',24.0,120),
('AC-BOT-02','Hydra 600ml Bottle','Accessories',18.0,64),
('AP-TEE-01','Tempo Dry Tee','Apparel',35.0,0),
('SH-RUN-03','Cloudstride GTX Waterproof','Shoes',159.0,11);

CREATE TABLE sales_order (order_id TEXT PRIMARY KEY, unified_id TEXT, order_date TEXT, status TEXT, total_amount REAL, channel TEXT, promised_date TEXT);
INSERT INTO sales_order VALUES
('SO-10001','UI-001','2025-12-02','DELIVERED',153.0,'Web','2025-12-06'),
('SO-10023','UI-001','2026-06-18','DELIVERED',59.0,'App','2026-06-21'),
('SO-10045','UI-001','2026-11-12','DELAYED',189.0,'Web','2026-11-18'),
('SO-10002','UI-002','2026-01-10','DELIVERED',129.0,'Store','2026-01-10'),
('SO-10003','UI-002','2026-08-22','RETURNED',99.0,'Web','2026-08-26'),
('SO-10004','UI-003','2026-10-30','SHIPPED',42.0,'App','2026-11-04'),
('SO-10005','UI-004','2025-03-14','DELIVERED',338.0,'Web','2025-03-18'),
('SO-10006','UI-004','2025-09-09','DELIVERED',179.0,'Web','2025-09-12'),
('SO-10007','UI-004','2026-04-01','DELIVERED',288.0,'Store','2026-04-01'),
('SO-10008','UI-004','2026-10-20','DELIVERED',159.0,'Web','2026-10-24'),
('SO-10009','UI-005','2026-02-27','DELIVERED',203.0,'App','2026-03-03'),
('SO-10010','UI-005','2026-09-15','DELIVERED',24.0,'App','2026-09-18'),
('SO-10011','UI-007','2026-07-07','CANCELLED',149.0,'Web','2026-07-11'),
('SO-10012','UI-009','2024-12-12','DELIVERED',412.0,'Web','2024-12-16'),
('SO-10013','UI-009','2025-11-28','DELIVERED',129.0,'Web','2025-12-02'),
('SO-10014','UI-010','2026-11-01','PROCESSING',117.0,'App','2026-11-22');

CREATE TABLE sales_order_item (order_id TEXT, sku TEXT, qty INTEGER, unit_price REAL);
INSERT INTO sales_order_item VALUES
('SO-10001','SH-RUN-01',1,129.0),('SO-10001','AC-SOC-01',1,24.0),
('SO-10023','AC-SOC-01',1,24.0),('SO-10023','AP-TEE-01',1,35.0),
('SO-10045','JK-TRL-01',1,179.0),('SO-10045','AC-BOT-02',1,10.0),
('SO-10002','SH-RUN-01',1,129.0),('SO-10003','JK-WND-02',1,99.0),
('SO-10004','AC-BOT-02',1,18.0),('SO-10004','AC-SOC-01',1,24.0),
('SO-10005','SH-TRL-02',2,149.0),('SO-10005','AC-BOT-02',2,20.0),
('SO-10006','JK-TRL-01',1,179.0),('SO-10007','SH-RUN-01',2,129.0),('SO-10007','AP-TEE-01',1,30.0),
('SO-10008','SH-RUN-03',1,159.0),('SO-10009','SH-RUN-03',1,159.0),('SO-10009','AC-SOC-01',1,24.0),('SO-10009','AC-BOT-02',1,20.0),
('SO-10010','AC-SOC-01',1,24.0),('SO-10011','SH-TRL-02',1,149.0),
('SO-10012','SH-TRL-02',2,149.0),('SO-10012','JK-WND-02',1,99.0),('SO-10012','AC-SOC-01',1,15.0),
('SO-10013','SH-RUN-01',1,129.0),('SO-10014','JK-WND-02',1,99.0),('SO-10014','AC-BOT-02',1,18.0);

CREATE TABLE email_engagement (event_id TEXT PRIMARY KEY, unified_id TEXT, campaign TEXT, event_type TEXT, event_time TEXT);
INSERT INTO email_engagement VALUES
('EE-1','UI-001','Black Friday Preview','OPEN','2026-11-14T08:01:00Z'),
('EE-2','UI-001','Black Friday Preview','CLICK','2026-11-14T08:03:00Z'),
('EE-3','UI-001','Trail Season','OPEN','2026-10-02T19:20:00Z'),
('EE-4','UI-002','Black Friday Preview','OPEN','2026-11-14T09:10:00Z'),
('EE-5','UI-004','Black Friday Preview','OPEN','2026-11-14T07:00:00Z'),
('EE-6','UI-004','Black Friday Preview','CLICK','2026-11-14T07:02:00Z'),
('EE-7','UI-004','Trail Season','CLICK','2026-10-02T12:44:00Z'),
('EE-8','UI-005','Trail Season','OPEN','2026-10-03T03:12:00Z'),
('EE-9','UI-009','Black Friday Preview','OPEN','2026-11-15T16:30:00Z'),
('EE-10','UI-008','Welcome Series','OPEN','2026-09-02T10:00:00Z'),
('EE-11','UI-008','Welcome Series','CLICK','2026-09-02T10:01:00Z');

CREATE TABLE web_engagement (event_id TEXT PRIMARY KEY, unified_id TEXT, sku TEXT, event_type TEXT, event_time TEXT);
INSERT INTO web_engagement VALUES
('WE-1','UI-001','JK-WND-02','PRODUCT_VIEW','2026-11-15T20:01:00Z'),
('WE-2','UI-001','JK-WND-02','PRODUCT_VIEW','2026-11-16T21:11:00Z'),
('WE-3','UI-001','JK-TRL-01','PRODUCT_VIEW','2026-11-17T07:45:00Z'),
('WE-4','UI-001','SH-RUN-03','PRODUCT_VIEW','2026-11-18T22:05:00Z'),
('WE-5','UI-001','JK-WND-02','ADD_TO_CART','2026-11-18T22:09:00Z'),
('WE-6','UI-003','SH-RUN-01','PRODUCT_VIEW','2026-11-10T13:00:00Z'),
('WE-7','UI-006','SH-RUN-01','PRODUCT_VIEW','2026-11-12T18:20:00Z'),
('WE-8','UI-006','SH-RUN-01','ADD_TO_CART','2026-11-12T18:24:00Z'),
('WE-9','UI-008','SH-TRL-02','PRODUCT_VIEW','2026-11-19T09:00:00Z'),
('WE-10','UI-005','JK-TRL-01','PRODUCT_VIEW','2026-11-11T02:30:00Z');

CREATE TABLE service_case (case_id TEXT PRIMARY KEY, unified_id TEXT, subject TEXT, status TEXT, priority TEXT, created_at TEXT, order_id TEXT);
INSERT INTO service_case VALUES
('CS-501','UI-001','Where is my order?','OPEN','High','2026-11-19T10:12:00Z','SO-10045'),
('CS-502','UI-002','Return label not received','CLOSED','Medium','2026-08-28T11:00:00Z','SO-10003'),
('CS-503','UI-004','Shoe sizing question','CLOSED','Low','2026-04-05T15:20:00Z',NULL),
('CS-504','UI-007','Refund for cancelled order','CLOSED','Medium','2026-07-08T09:40:00Z','SO-10011'),
('CS-505','UI-010','Change delivery address','OPEN','Medium','2026-11-02T08:15:00Z','SO-10014');

-- Unified link records (which source record belongs to which unified profile)
CREATE TABLE source_link (unified_id TEXT, source TEXT, source_record_id TEXT);
INSERT INTO source_link VALUES
('UI-001','Web','WEB-88213'),('UI-001','OMS','550193'),('UI-001','CRM','0035g00000PRIYA1'),('UI-001','Marketing','priya.sharma@example.com'),('UI-001','App','NW-77810'),
('UI-002','Web','WEB-11002'),('UI-002','CRM','0035g00000RAHUL1'),
('UI-003','App','NW-80211'),
('UI-004','Web','WEB-40021'),('UI-004','OMS','551877'),('UI-004','CRM','0035g00000DANO01'),('UI-004','Marketing','d.okafor@example.com'),
('UI-005','App','NW-60100'),('UI-005','Marketing','mei.tanaka@example.com'),
('UI-006','Web','WEB-99120'),
('UI-007','Web','WEB-70707'),('UI-007','CRM','0035g00000SOFI01'),
('UI-008','Marketing','arjun.nair@example.com'),('UI-008','Web','WEB-99800'),
('UI-009','Web','WEB-10009'),('UI-009','OMS','540009'),('UI-009','CRM','0035g00000EMMA01'),('UI-009','Marketing','emma.clarke@example.com'),
('UI-010','App','NW-91010'),('UI-010','OMS','560010');
