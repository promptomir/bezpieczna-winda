create table if not exists spotkania (
  spotkanie_o timestamp(0) primary key
    check (spotkanie_o = date_trunc('minute', spotkanie_o))
);
