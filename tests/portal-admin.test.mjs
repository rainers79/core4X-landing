import test from 'node:test';
import assert from 'node:assert/strict';
import handler, { projectAccount } from '../api/portal-session.js';

const member = { id: 5, user_login: 'member', is_platform_admin: false, organizations: [{ id: 2, name: 'Own', membership_status: 'active', membership_role: 'owner', plan: 'pro' }] };
const admin = { id: 1, user_login: 'platform', is_platform_admin: true, organizations: [{ id: 3, name: 'Other', membership_status: 'platform_admin', membership_role: 'superadmin' }], activeOrganizationId: 3 };
function response() {
  return { headers: {}, code: 0, data: null, setHeader(k,v) { this.headers[k]=v }, status(code) { this.code=code; return this }, json(data) { this.data=data; return this } };
}
const req = (cookie = '', view = 'admin') => ({ method: 'GET', headers: { cookie }, query: { view } });
const session = '__Host-core4x-portal=abc.def.ghi';
test('customer projection never grants admin based on organization or WordPress role', () => {
  assert.equal(projectAccount({...member, roles:['administrator']}).isPlatformAdmin,false);
  assert.equal(projectAccount({...member,is_platform_admin:'true'}).isPlatformAdmin,false);
  assert.equal(projectAccount(admin).organizations.length,0);
  assert.equal(projectAccount(admin).personalLicense,null);
});
test('anonymous admin request is rejected', async () => {
  const res=response(); await handler(req(),res);
  assert.equal(res.code,401); assert.equal(res.data.admin,undefined);
});
test('regular authenticated member cannot access admin links or metrics', async () => {
  const previous=globalThis.fetch;
  let calls=0;
  globalThis.fetch=async () => { calls++; return new Response(JSON.stringify(member)) };
  try { const res=response(); await handler(req(session),res);
    assert.equal(res.code,403); assert.equal(res.data.admin,undefined); assert.equal(calls,1);
    assert.match(res.headers['Cache-Control'],/no-store/);
  } finally { globalThis.fetch=previous }
});
test('verified platform admin can access allowlisted statistics and links', async () => {
  const previous=globalThis.fetch;
  globalThis.fetch=async url => new Response(JSON.stringify(url.endsWith('/me') ? admin : { success:true, counts:{ organizations_total:7, licenses_expired:2, private_field:99 } }));
  try { const res=response(); await handler(req(session),res);
    assert.equal(res.code,200); assert.deepEqual(res.data.admin.counts,{organizations_total:7,licenses_expired:2});
    assert.equal(res.data.admin.links.scc,'https://monitor.core4xapp.com');
    assert.equal(res.data.admin.links.operator,'https://operator.core4xapp.com');
  } finally { globalThis.fetch=previous }
});
test('expired or revoked session fails closed', async () => {
  const previous=globalThis.fetch;
  globalThis.fetch=async () => new Response('{}',{status:401});
  try { const res=response(); await handler(req(session),res);
    assert.equal(res.code,401); assert.equal(res.data.admin,undefined); assert.match(res.headers['Set-Cookie'],/Max-Age=0/);
  } finally { globalThis.fetch=previous }
});
