-- Avatar bucket: public to read through its URL, writable only inside the owner's folder.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com');

select results_eq(
  $$select public from storage.buckets where id = 'user-avatars'$$,
  array[true], 'the user-avatars bucket exists and is public'
);
select results_eq(
  $$select allowed_mime_types from storage.buckets where id = 'user-avatars'$$,
  $$values (array['image/jpeg', 'image/png', 'image/webp'])$$, 'only images can be uploaded'
);

-- Bob already has an avatar.
insert into storage.objects (bucket_id, name)
values ('user-avatars', '22222222-2222-2222-2222-222222222222/avatar-1.jpg');

set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}';

select lives_ok(
  $$insert into storage.objects (bucket_id, name)
    values ('user-avatars', '11111111-1111-1111-1111-111111111111/avatar-1.jpg')$$,
  'Alice can upload into her own folder'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name)
    values ('user-avatars', '22222222-2222-2222-2222-222222222222/avatar-2.jpg')$$,
  '42501', null, 'Alice cannot upload into Bob''s folder'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name)
    values ('user-avatars', 'avatar-at-the-root.jpg')$$,
  '42501', null, 'uploads outside a user folder are refused'
);
select results_eq(
  $$select count(*)::integer from storage.objects
    where name = '22222222-2222-2222-2222-222222222222/avatar-1.jpg'$$,
  array[0], 'Alice cannot list Bob''s files (the public URL still serves them)'
);

select * from finish();
rollback;
