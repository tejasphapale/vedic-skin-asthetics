import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';

const MIGRATIONS = 'D:/websites/vedic-skin-asthetics/supabase/migrations';
const results = [];
const ok = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
};

const pgEmbed = new EmbeddedPostgres({
  databaseDir: path.resolve('./pgdata'),
  user: 'postgres',
  password: 'postgres',
  port: 55432,
  persistent: false,
});

await pgEmbed.initialise();
await pgEmbed.start();

// ensure UTF8 encoding (default cluster locale may be WIN1252)
{
  const admin = new pg.Client({ host: '127.0.0.1', port: 55432, user: 'postgres', password: 'postgres', database: 'postgres' });
  await admin.connect();
  await admin.query(`drop database if exists clinic_test`);
  await admin.query(`create database clinic_test encoding 'UTF8' template template0`);
  await admin.end();
}

const client = new pg.Client({
  host: '127.0.0.1', port: 55432, user: 'postgres',
  password: 'postgres', database: 'clinic_test',
});
await client.connect();

async function runSql(file) {
  const sql = fs.readFileSync(file, 'utf8');
  await client.query(sql);
}

// 1. stub layer
try {
  await runSql('./stub.sql');
  ok('supabase stub layer (roles/auth/storage)', true);
} catch (e) { ok('supabase stub layer', false, e.message); process.exit(1); }

// 2. apply migrations in manifest order
const files = fs.readdirSync(MIGRATIONS).filter(f => f.endsWith('.sql')).sort();
for (const f of files) {
  try {
    await runSql(path.join(MIGRATIONS, f));
    ok(`apply ${f}`, true);
  } catch (e) {
    ok(`apply ${f}`, false, e.message.split('\n')[0]);
  }
}

// 3. manifest verification: 53 app_* tables, all with RLS
try {
  const { rows } = await client.query(
    `select count(*)::int n from pg_tables where schemaname='public' and substring(tablename from 1 for 4) = 'app_'`);
  if (rows[0].n !== 53) {
    const { rows: names } = await client.query(
      `select tablename from pg_tables where schemaname='public' and substring(tablename from 1 for 4) = 'app_' order by 1`);
    console.log('TABLES:', names.map(r => r.tablename).join(', '));
  }
  ok('app_* table count = 53', rows[0].n === 53, `got ${rows[0].n}`);
} catch (e) { ok('app_* table count', false, e.message); }

try {
  const { rows } = await client.query(
    `select c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace
     where n.nspname='public' and substring(c.relname from 1 for 4) = 'app_' and c.relkind='r' and not c.relrowsecurity`);
  ok('all app_* tables have RLS', rows.length === 0, rows.map(r => r.relname).join(',') || 'none missing');
} catch (e) { ok('RLS coverage check', false, e.message); }

// 4. helper functions exist
for (const fn of ['is_clinic_member()', 'app_role(text[])', 'app_has_role(text[])', 'submit_booking(text,text,text,text,date,text,text,text,text)']) {
  try {
    const name = fn.split('(')[0];
    const { rows } = await client.query(
      `select proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
       where n.nspname='public' and p.proname=$1`, [name]);
    ok(`function public.${name} exists`, rows.length > 0);
  } catch (e) { ok(`function ${fn}`, false, e.message); }
}

// 5. storage buckets created
try {
  const { rows } = await client.query(`select id, public from storage.buckets order by id`);
  ok('storage buckets', rows.length >= 2, rows.map(r => `${r.id}(public=${r.public})`).join(', '));
} catch (e) { ok('storage buckets', false, e.message); }

// 6. submit_booking RPC as anon (no JWT)
try {
  await client.query('begin');
  try {
    await client.query(`set local role anon`);
    const { rows } = await client.query(
      `select public.submit_booking('Test Patient','9876543210','test@example.com','HydraFacial', current_date + 2, '10:30','Dr Test','Some concern','') as ref`);
    ok('submit_booking RPC returns ref', /^BK-/.test(rows[0].ref), `ref=${rows[0].ref}`);
  } finally {
    await client.query('rollback');
  }
} catch (e) { ok('submit_booking RPC', false, e.message.split('\n')[0]); }

// 7. anon cannot read appointments
try {
  await client.query('begin');
  try {
    await client.query(`set local role anon`);
    const { rows } = await client.query(`select count(*)::int n from public.appointments`);
    ok('anon SELECT appointments denied/empty', rows[0].n === 0, `rows=${rows[0].n}`);
  } finally {
    await client.query('rollback');
  }
} catch (e) {
  ok('anon SELECT appointments denied', /permission denied|row-level security/i.test(e.message), e.message.split('\n')[0]);
}

// 8. member flow: create auth user + app_members owner, then member can read app_patients
try {
  const uid = '11111111-1111-1111-1111-111111111111';
  await client.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1,'owner@test.dev','{"full_name":"Owner"}')`, [uid]);
  await client.query(`insert into public.app_members (user_id, email, full_name, role) values ($1,'owner@test.dev','Owner','owner')`, [uid]);

  await client.query('begin');
  try {
    await client.query(`set local role authenticated`);
    await client.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid]);
    const role = await client.query(`select public.app_role() as r`);
    ok('app_role() = owner for member', role.rows[0].r === 'owner', `got ${role.rows[0].r}`);

    await client.query(
      `insert into public.app_patients (id, full_name, mobile) values ('p-test-1','Test Patient','9876543210')`);
    const cnt = await client.query(`select count(*)::int n from public.app_patients where id='p-test-1'`);
    ok('owner can insert+read app_patients', cnt.rows[0].n === 1);
  } finally {
    await client.query('rollback');
  }
} catch (e) { ok('member RLS flow', false, e.message.split('\n')[0]); }

// 9. non-member authenticated user denied on app_patients
try {
  const uid2 = '22222222-2222-2222-2222-222222222222';
  await client.query(`insert into auth.users (id, email) values ($1,'stranger@test.dev')`, [uid2]);
  await client.query('begin');
  try {
    await client.query(`set local role authenticated`);
    await client.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid2]);
    const { rows } = await client.query(`select count(*)::int n from public.app_patients`);
    ok('non-member sees 0 app_patients', rows[0].n === 0, `rows=${rows[0].n}`);
  } finally {
    await client.query('rollback');
  }
} catch (e) { ok('non-member denial', false, e.message.split('\n')[0]); }

// 10. rerun idempotency: apply 0007 twice
try {
  await runSql(path.join(MIGRATIONS, '0007_rls.sql'));
  await runSql(path.join(MIGRATIONS, '0003_clinic_core.sql'));
  ok('migrations rerun idempotent (0007+0003 twice)', true);
} catch (e) { ok('migration rerun idempotency', false, e.message.split('\n')[0]); }

// 11. honeypot: submit_booking with filled honeypot returns a ref but inserts nothing
try {
  await client.query('begin');
  try {
    await client.query(`set local role anon`);
    const before = await client.query(`select count(*)::int n from public.appointments`);
    const { rows } = await client.query(
      `select public.submit_booking('Bot','9000000001','','x', null,'','spam','', 'filled') as ref`);
    const after = await client.query(`select count(*)::int n from public.appointments`);
    ok('honeypot submit discarded (no row inserted)',
      /^BK-/.test(rows[0].ref) && before.rows[0].n === after.rows[0].n,
      `ref=${rows[0].ref} before=${before.rows[0].n} after=${after.rows[0].n}`);
  } finally { await client.query('rollback'); }
} catch (e) { ok('honeypot discard', false, e.message.split('\n')[0]); }

// committed fixtures for role-visibility tests (postgres bypasses RLS)
await client.query(`insert into public.app_patients (id, full_name, mobile) values ('p-fixture','Fixture Patient','9000000000') on conflict (id) do nothing`);
await client.query(`insert into public.app_prescriptions (id, patient_id, prescription_date) values ('rx-fixture','p-fixture', current_date::text) on conflict (id) do nothing`);

// 12. role matrix checks
async function asMember(uid, role, fn, label) {
  await client.query(`insert into auth.users (id, email) values ($1,$2) on conflict (id) do nothing`, [uid, `${role}@test.dev`]);
  await client.query(`insert into public.app_members (user_id, email, full_name, role) values ($1,$2,$3,$4) on conflict (user_id) do update set role=$4`, [uid, `${role}@test.dev`, role, role]);
  await client.query('begin');
  try {
    await client.query(`set local role authenticated`);
    await client.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid]);
    return await fn();
  } finally { await client.query('rollback'); }
}

const staffUid = '33333333-3333-3333-3333-333333333333';
const recepUid = '44444444-4444-4444-4444-444444444444';

// staff can read patients but not settings-write; receptionist excluded from clinical
try {
  const r = await asMember(staffUid, 'staff', async () => {
    const p = await client.query(`select count(*)::int n from public.app_patients`);
    const presc = await client.query(`select count(*)::int n from public.app_prescriptions`);
    const sett = await client.query(`select count(*)::int n from public.app_settings`);
    return { p: p.rows[0].n, presc: presc.rows[0].n, sett: sett.rows[0].n };
  }, 'staff reads');
  ok('staff reads patients/prescriptions/settings', r.p >= 1 && r.presc >= 1 && r.sett >= 0, JSON.stringify(r));
} catch (e) { ok('staff reads', false, e.message.split('\n')[0]); }

try {
  const n = await asMember(recepUid, 'receptionist', async () => {
    const { rows } = await client.query(`select count(*)::int n from public.app_prescriptions`);
    return rows[0].n;
  }, 'recep clinical');
  ok('receptionist sees 0 clinical rows (app_prescriptions)', n === 0, `rows=${n}`);
} catch (e) { ok('receptionist clinical denial', false, e.message.split('\n')[0]); }

// staff CAN read prescriptions (clinical role) — verify distinction
try {
  const n = await asMember(staffUid, 'staff', async () => {
    const { rows } = await client.query(`select count(*)::int n from public.app_prescriptions`);
    return rows[0].n;
  }, 'staff presc');
  ok('staff CAN read app_prescriptions', n >= 1, `rows=${n}`);
} catch (e) { ok('staff prescriptions', false, e.message.split('\n')[0]); }

// append-only: staff inserts stock_movement but UPDATE is denied
try {
  const res = await asMember(staffUid, 'staff', async () => {
    await client.query(`insert into public.app_products (id, name) values ('prod-x','Test Prod')`);
    await client.query(
      `insert into public.app_stock_movements (id, product_id, movement_type, quantity, stock_before, stock_after)
       values ('mv-rls-1','prod-x','adjustment',1,0,1)`);
    try {
      await client.query(`update public.app_stock_movements set quantity=2 where id='mv-rls-1'`);
    } catch { /* RLS may raise instead of silently filtering */ }
    const { rows } = await client.query(`select quantity from public.app_stock_movements where id='mv-rls-1'`);
    return rows[0].quantity;
  }, 'movements');
  ok('stock_movements append-only (update blocked)', res === 1 || res === 'update-denied', `post-update quantity=${res}`);
} catch (e) { ok('stock_movements append-only', false, e.message.split('\n')[0]); }

// receptionist cannot write settings; owner can
try {
  const res = await asMember(recepUid, 'receptionist', async () => {
    try {
      await client.query(`insert into public.app_settings (key, value) values ('k','v')`);
      return 'insert-allowed';
    } catch { return 'insert-denied'; }
  }, 'recep settings');
  ok('receptionist blocked from app_settings write', res === 'insert-denied', res);
} catch (e) { ok('recep settings denial', false, e.message.split('\n')[0]); }

// member can read website appointments (booking review)
try {
  const n = await asMember(staffUid, 'staff', async () => {
    const { rows } = await client.query(`select count(*)::int n from public.appointments`);
    return rows[0].n;
  }, 'member appts');
  ok('member can SELECT public.appointments', typeof n === 'number', `rows=${n}`);
} catch (e) { ok('member appointments read', false, e.message.split('\n')[0]); }

console.log('\n==== SUMMARY ====');
const fails = results.filter(r => !r.pass);
console.log(`${results.length - fails.length}/${results.length} checks passed`);
if (fails.length) fails.forEach(f => console.log('FAILED:', f.name, '—', f.detail));

await client.end();
await pgEmbed.stop();
process.exit(fails.length ? 1 : 0);
