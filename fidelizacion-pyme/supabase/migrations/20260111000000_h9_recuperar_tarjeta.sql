-- H9: recuperar la tarjeta de un cliente desde la caja.
-- Problema: el cliente cambia de celular, vuelve a escanear el QR y escribe su número. Ese número ya existe, así que
-- `enroll_customer` responde `telefono_registrado` y NO devuelve el token (si lo hiciera, cualquiera podría abrir la
-- tarjeta de otra persona escribiendo su número). El historial está intacto, pero el cliente no puede abrir su tarjeta.
-- Solución: quien atiende en caja (con su sesión de caja vigente) pide el enlace de la tarjeta y se lo envía por
-- WhatsApp **al número que está registrado**, no a uno que alguien escriba. El token solo viaja cuando se pide:
-- no se agrega a `caja_card_json`, que se entrega en cada búsqueda.

create or replace function card_recovery_link(p_session uuid, p_card uuid)
returns json language plpgsql security definer stable set search_path = public as $$
declare v_biz uuid; r record;
begin
  select business_id into v_biz from cards where id = p_card;
  if v_biz is null then raise exception 'tarjeta_no_encontrada'; end if;
  perform caja_membership(p_session, v_biz);   -- sesión de caja vigente de ESTE usuario en ESTE negocio

  select c.token, cu.name as customer, cu.phone, b.name as business into r
    from cards c
    join customers cu on cu.id = c.customer_id
    join businesses b on b.id = c.business_id
    where c.id = p_card;
  return json_build_object('token', r.token, 'customer', r.customer, 'phone', r.phone, 'business', r.business);
end $$;

revoke all on function card_recovery_link(uuid, uuid) from public, anon, authenticated;
grant execute on function card_recovery_link(uuid, uuid) to authenticated;

-- TODO(decisión): registrar quién y cuándo pidió el enlace (auditoría) y «cambiar celular» desde la ficha del cliente.
