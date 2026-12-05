// Draft: legacy exact-byte provenance classifier. Never infer ownership from a filename or a client-supplied role.
// The manifest is limited to reviewed catalog originals; it is not a complete provenance migration.
const LEGACY_BLOBS = {
  "22127": [
    "3d7dc2756773aee1ea69ad7734a8adadc1d0fa06"
  ],
  "37844": [
    "4f706a52dc5ae072f44045e30c88f700b476ad08"
  ],
  "44839": [
    "670e3f038008d372b10a08b8a4c4d3403fc855ac"
  ],
  "45627": [
    "bf76097d9e1d18904d1069f92201672fde1940d2"
  ],
  "46388": [
    "323b7fc0e69295a6813963cac0f7f299a9358076"
  ],
  "54151": [
    "610cd86443db5a37a8372f5b7cb321c339731d9e"
  ],
  "55464": [
    "c87a12b07ff711fea054c71700c074d52fa94555"
  ],
  "57026": [
    "a1531b39cb26a102563a8fff365c2dbfe50a0e17"
  ],
  "65870": [
    "44f10d14b0a4c68d4c5c32ded61e2058131e3725"
  ],
  "74487": [
    "228ab616f7f8aa1ed7307165be1a96709ae36c3b"
  ],
  "76760": [
    "1cdfd5924220b24db4b0d4ab326c1e2a05fc46b3"
  ],
  "77221": [
    "138b3819c435e2cf1f082e89f94d8d105d35a186"
  ],
  "77460": [
    "6fd227741c9cc187897c059f40c1b081166c518b"
  ],
  "84354": [
    "eb209f45cac80b0b7c4ebdd6f869329eb672f0a9"
  ],
  "92387": [
    "d23244755240918310ae01db86fa8b51d21efb29"
  ],
  "96005": [
    "bc7d01fa29a723a96af8295029fba4bbd0a2c4c3"
  ],
  "100843": [
    "f1bc8e09df19f297c721ab3f90dbbb9ce64b77eb"
  ],
  "101440": [
    "570a20c11a7a7ca18c8c95fffa627b17f188d4a5"
  ],
  "103197": [
    "01a771fe647f70fa9ba826ccc53f0fd4bb1c8221"
  ],
  "103575": [
    "3b160f9c668970e9bad43e1d839740e77d353a92"
  ],
  "103892": [
    "3e5c6944355e3c4ab0dd774e0e8fc45121bced6a"
  ],
  "104867": [
    "31f71a922b6b7da2dd1ed4c88d9566b901cc74f7"
  ],
  "105146": [
    "acfdcdf90be51c566a0fdab96945e7b0fc8be487"
  ],
  "106966": [
    "92eaf4f33bfd72b0584441a3ab41a85a326fb1a1"
  ],
  "111625": [
    "43d2371d1749935272044a483bf129b6a6462c2e"
  ],
  "112229": [
    "24037e8525b9a720b2fed16a6af6e3d6e3ab99cb"
  ],
  "113132": [
    "2e0bad51f8f17676142809cd2902931fe4d92891"
  ],
  "113448": [
    "a8befa172b6be7ff178aef1b3220861ac94ff3ad"
  ],
  "115302": [
    "9b74b074fbdf815db79bab6ddc8b4138dcc98df0"
  ],
  "117001": [
    "f7e11ee5cf8319c2c695cc6e4c96402a9616318a"
  ],
  "119795": [
    "562c051f399f0a545a1a30a946a6d77c568e9ac7"
  ],
  "120915": [
    "ab0ab06639e7af6192ecd2d07a36625eade8a411"
  ],
  "122095": [
    "e761e493ea506fea1bea6662d3d33dc8fe4eafde"
  ],
  "127039": [
    "c5674b3893c33da254feeb8872e697273f5eb2a7"
  ],
  "132021": [
    "4bd4991818d4b79d056499217a2833b501d3a7d9"
  ],
  "132672": [
    "167e15cfb0e4705945c23a2ba9c68c983cc6cc99"
  ],
  "133000": [
    "cdbe4f8c0f4d43a7e8f8efaf16f818c5655039e6"
  ],
  "133069": [
    "c526ec892383a2f47e4e61bce439d42385a46f1b"
  ],
  "133644": [
    "47c9e8911aa1f72e5e100a04c2069645ccc00595"
  ],
  "133796": [
    "0ce17bc13c937ae0801ff78b829be7dd3ee2dd16"
  ],
  "136606": [
    "ff982c07ae9657b6d435a32ad6cfacd5cec3197b"
  ],
  "141980": [
    "7ba2a47c3bf3e487343b6bc6ae404adae3bc76be"
  ],
  "153970": [
    "c62f8f6fe45f8f15c6208ca474ed00cd3d716d02"
  ],
  "155466": [
    "7ee12250f194576a112bfdc12e80205425884180"
  ],
  "160224": [
    "676cdf5f2a570fffaf6a444286e3934080211dea"
  ],
  "171723": [
    "f7fe22a332e5690a2465a4142b7fde2d1e3538dd"
  ],
  "172178": [
    "4513ba5da23ca5694bec12378f89abbd66629095"
  ],
  "178254": [
    "9655832f43cecaca448ffafa2e482794a127dc4a"
  ],
  "186977": [
    "38dab1ca50a8e434dd9c55cdd45ded02117354bb"
  ],
  "191170": [
    "aa56122b585db842f5f2817c8746df49b958e37e"
  ],
  "206840": [
    "8672f0c1d731a44e717b03035306c88dd559ed78"
  ],
  "211101": [
    "db115facccd7ba230b7734b9a77884f218db74f1"
  ],
  "211420": [
    "1968d395f3e3fdafd2a43ab640674a3d89575ecd"
  ],
  "218664": [
    "c832c7168dfa3c9b893c08990a6a3750a6b0d0f2"
  ],
  "222969": [
    "2b3e04154abfc8700d0c98acd8c0cac12eba8507"
  ],
  "224088": [
    "10b049a0117183644467a7e61d059b317b631373"
  ],
  "224464": [
    "d2b4376ea51427f3f8115a00c3246e2e2567a9c7"
  ],
  "233878": [
    "962606b13111b3a437297a3c0e72694794445bbf"
  ],
  "285998": [
    "faa1be85a721cac0cd89cfcb310f9c1f128d5890"
  ],
  "292346": [
    "142dabc7319bfb8125dbac02a65a37a9214e220d"
  ],
  "317588": [
    "eebaa49b44cb4039caddd272a9aa2801355e1dd8"
  ],
  "336058": [
    "b8e0e2bab0308b86d23ab6ce85a1f2a61dd42a30"
  ],
  "443114": [
    "16dc5a470e9ae2be531162c2c23695163108bff2"
  ],
  "621683": [
    "8f047fe54be56a099e6de10d27dbd4b9e22ffa32"
  ],
  "671886": [
    "62b5afa6853401fea81dde1af9cc782e1d09d2bd"
  ],
  "732528": [
    "e3c1aee2fe630b3be67d3a88bed8ab6b2ba284a0"
  ],
  "852102": [
    "e698d0b906bb3adce14d8da882920bcc1ea9be7c"
  ],
  "855701": [
    "eef02f82e8bf1e5b04c2946e20d5554a3c8a8da4"
  ],
  "960673": [
    "ee4afc75bc7a00e63d9041b1dc2c482454c8ff47"
  ]
};
const encoder = new TextEncoder();
export async function isPrivateConditioningAsset(env, asset) {
  if (!asset || asset.kind !== 'source' || !String(asset.mime || '').startsWith('image/')) return false;
  const expected = LEGACY_BLOBS[String(asset.bytes)];
  if (!expected) return false;
  const object = await env.LAB_MEDIA.get(asset.object_key);
  // A candidate whose provenance cannot be checked must not be disclosed.
  if (!object) throw new Error('Reference provenance could not be verified.');
  const bytes = new Uint8Array(await object.arrayBuffer());
  if (bytes.length !== Number(asset.bytes)) throw new Error('Reference size could not be verified.');
  const prefix = encoder.encode('blob ' + bytes.length + '\0');
  const input = new Uint8Array(prefix.length + bytes.length);
  input.set(prefix); input.set(bytes, prefix.length);
  // Git object IDs recognize existing exact copies. Not an authentication primitive.
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', input));
  const hex = Array.from(hash, n => n.toString(16).padStart(2, '0')).join('');
  return expected.includes(hex);
}
export async function customerAssetReadable(env, identity, asset) {
  if (!asset || asset.owner_id !== identity.id) return false;
  if (identity.kind === 'owner') return true;
  if (identity.kind !== 'customer') return false;
  return !(await isPrivateConditioningAsset(env, asset));
}
const idFields = ['sourceId','primarySourceId','startSourceId','endSourceId','imageSourceId','videoSourceId','maskSourceId','replacementSourceId','referenceSourceId','transferSourceId'];
const arrayFields = ['referenceSourceIds','transferSourceIds'];
function collectIds(obj, ids) {
  if (!obj || typeof obj !== 'object') return;
  for (const k of idFields) if (typeof obj[k] === 'string') ids.add(obj[k]);
  for (const k of arrayFields) if (Array.isArray(obj[k])) for (const id of obj[k]) if (typeof id === 'string') ids.add(id);
}
function redactFields(obj, hidden) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = {...obj};
  for (const k of idFields) if (hidden.has(out[k])) out[k] = null;
  for (const k of arrayFields) {
    if (!Array.isArray(out[k])) continue;
    const keep = out[k].map((id, i) => ({id, i})).filter(x => !hidden.has(x.id));
    if (k === 'referenceSourceIds' && Array.isArray(out.referenceRoles)) out.referenceRoles = keep.map(x => out.referenceRoles[x.i] ?? null);
    out[k] = keep.map(x => x.id);
  }
  delete out.moodReferenceManifest;
  return out;
}
export async function projectCustomerGeneration(env, owner, payload, rows) {
  if (!payload || typeof payload !== 'object') return payload;
  const jobs = [payload.job, payload.active, ...(Array.isArray(payload.jobs) ? payload.jobs : []), ...(Array.isArray(payload.activeJobs) ? payload.activeJobs : [])].filter(Boolean);
  const quotes = [...(payload.settings ? [payload] : []), ...(Array.isArray(payload.quotes) ? payload.quotes : [])];
  const ids = new Set();
  for (const row of [...jobs, ...quotes]) { collectIds(row, ids); collectIds(row.settings, ids); }
  const found = new Set(), hidden = new Set();
  const all = [...ids];
  for (let i=0; i<all.length; i+=40) {
    const batch = all.slice(i, i+40);
    const assets = await rows(env, 'SELECT id,owner_id,object_key,kind,mime,bytes FROM assets WHERE owner_id=? AND id IN (' + batch.map(()=>'?').join(',') + ')', owner, ...batch);
    for (const asset of assets) {
      if (asset.owner_id !== owner) continue;
      found.add(asset.id);
      if (await isPrivateConditioningAsset(env, asset)) hidden.add(asset.id);
    }
  }
  for (const id of all) if (!found.has(id)) hidden.add(id);
  const project = (row, isJob) => {
    if (!row || typeof row !== 'object') return row;
    const next = redactFields(row, hidden);
    if (row.settings && typeof row.settings === 'object') {
      next.settings = redactFields(row.settings, hidden);
      // This field exists only in some curated Mood records.
      // Preserve quote binding; complete server replay and authored-prompt migration are still required.
      if (isJob && typeof row.settings.moodOriginalPrompt === 'string') next.settings.prompt = row.settings.moodOriginalPrompt;
    }
    return next;
  };
  let out = {...payload};
  for (const k of ['job','active']) if (payload[k]) out[k] = project(payload[k], true);
  for (const k of ['jobs','activeJobs']) if (Array.isArray(payload[k])) out[k] = payload[k].map(j=>project(j, true));
  if (payload.settings) out = {...out,...project(payload,false)};
  if (Array.isArray(payload.quotes)) out.quotes = payload.quotes.map(q=>project(q,false));
  return out;
}
export async function protectCustomerGenerationResponse(env, identity, response, rows) {
  if (identity.kind !== 'customer' || !response.ok || !(response.headers.get('content-type') || '').includes('application/json')) return response;
  const payload = await response.json();
  const result = await projectCustomerGeneration(env, identity.id, payload, rows);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.set('cache-control','no-store');
  return new Response(JSON.stringify(result), {status:response.status,headers});
}
