import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getAdmin } from '../../lib/auth';
import { pool } from '../../lib/db';

async function setShopVisibility(fd: FormData) {
  'use server';
  const admin = await getAdmin();
  if (!admin || admin.role !== 'admin') throw Error('Sem permissão para alterar a visibilidade da lojinha.');
  const value = fd.get('visible');
  if (value !== 'true' && value !== 'false') throw Error('Estado inválido.');
  const visible = value === 'true';

  // A atualização e o registro de auditoria são feitos atomicamente.
  await pool.query(
    `WITH changed AS (
       UPDATE site_settings SET shop_visible=$1, updated_at=now(), updated_by=$2
       WHERE id=1 AND shop_visible IS DISTINCT FROM $1
       RETURNING id
     )
     INSERT INTO audit_logs(actor_id,action,details)
     SELECT $2,'shop.visibility.update',jsonb_build_object('visible',$1::boolean)
     FROM changed`,
    [visible, admin.id]
  );
  revalidatePath('/');
  revalidatePath('/loja');
  revalidatePath('/admin');
  redirect('/admin?tab=shop');
}

export default function ShopVisibility({ visible }: { visible: boolean }) {
  return (
    <section aria-labelledby="shop-visibility-title" style={{
      padding: '20px', margin: '0 0 20px', border: '1px solid #dce8e3',
      borderRadius: 16, background: '#fff', boxShadow: '0 6px 20px rgba(15,46,40,.05)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', color: '#175447', background: '#e8f3ef' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l2-5h14l2 5v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9z"/><path d="M5 15v5h14v-5M10 20v-5h4v5"/></svg>
        </div>
        <div style={{ flex: '1 1 180px' }}>
          <h3 id="shop-visibility-title" style={{ fontSize: '1.1rem', color: '#153e35' }}>Visibilidade da Lojinha</h3>
          <p className="muted small">Controle de publicação no site público</p>
        </div>
        <span role="status" style={{ background: visible ? '#e7f5ec' : '#f2f3f4', color: visible ? '#17643b' : '#515a60', borderRadius: 999, padding: '6px 12px', fontWeight: 700, fontSize: 13 }}>
          {visible ? '● Visível no site' : '○ Oculta no site'}
        </span>
      </div>
      <p style={{ color: '#485c55', fontSize: 14, marginBottom: 14 }}>
        {visible ? 'Os visitantes podem acessar a lojinha e fazer novos pedidos.' : 'A lojinha está indisponível para visitantes. Você pode continuar gerenciando todos os produtos e pedidos neste painel.'}
      </p>
      <form action={setShopVisibility}>
        <input type="hidden" name="visible" value={String(!visible)} />
        <button type="submit" className={`btn ${visible ? 'btn-outline' : 'btn-primary'}`} style={{ minHeight: 44 }}>
          {visible ? 'Ocultar Lojinha' : 'Publicar Lojinha'}
        </button>
      </form>
      <p className="muted small" style={{ marginTop: 12 }}>Nenhum produto, pedido ou arquivo digital será excluído. Compras anteriores permanecem acessíveis.</p>
    </section>
  );
}
