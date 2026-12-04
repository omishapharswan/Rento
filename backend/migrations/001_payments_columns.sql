alter table payments add column if not exists razorpay_signature varchar(256);
alter table payments add column if not exists currency varchar(3) not null default 'INR';
